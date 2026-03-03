'use client';

import React, { useState, useRef } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface BlueprintData {
  idea: string;
  problemStatement: string;
  targetAudience: string;
  personas: Array<{
    name: string;
    role?: string;
    age?: string;
    goals?: string[];
    painPoints?: string[];
    techSavviness?: string;
  }>;
  competitors: Array<string | { name: string; strengths?: string; weaknesses?: string }>;
  marketSize: string;
  differentiators: string[];
  valueProposition: string;
  keyFeatures: string[];
  pricing: string;
  productName: string;
  tagline: string;
  tone: string;
  brandColors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  brandFont: string;
  logo: {
    type: 'generated' | 'uploaded' | 'none';
    url: string | null;
  };
  aiInsights: {
    ideaAnalysis?: {
      summary: string;
      strengths: string[];
      concerns: string[];
      suggestions: string[];
    };
    swotAnalysis?: {
      strengths: string[];
      weaknesses: string[];
      opportunities: string[];
      threats: string[];
      overallAssessment?: string;
    };
    featureSuggestions?: {
      mustHave: Array<{ feature: string; description: string }>;
      shouldHave: Array<{ feature: string; description: string }>;
      niceToHave: Array<{ feature: string; description: string }>;
    };
    valuePropRefinement?: {
      refinedValueProp: string;
      suggestions: string[];
    };
    nameSuggestions?: Array<{
      name: string;
      tagline: string;
      reasoning: string;
    }>;
    brandIdentity?: {
      names: Array<{
        name: string;
        tagline: string;
        reasoning: string;
      }>;
      suggestedTone: string;
      toneReasoning?: string;
      colorPalettes: Array<{
        name: string;
        description: string;
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        text: string;
      }>;
      fonts: Array<{
        name: string;
        category: string;
        description: string;
        googleFontUrl?: string;
      }>;
    };
  };
}

interface BlueprintPDFExportProps {
  data: BlueprintData;
}

export function BlueprintPDFExport({ data }: BlueprintPDFExportProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const colors = data.brandColors || {
    primary: '#6366f1',
    secondary: '#8b5cf6',
    accent: '#f59e0b',
    background: '#ffffff',
    text: '#1f2937',
  };

  async function generatePDF() {
    if (!contentRef.current) return;
    setIsGenerating(true);

    try {
      // Wait for images to load
      await new Promise(resolve => setTimeout(resolve, 500));

      const element = contentRef.current;
      
      // Get section boundaries (both top and bottom) before rendering
      const sections = element.querySelectorAll('[data-pdf-section]');
      const sectionRects: Array<{top: number, bottom: number}> = [];
      const containerTop = element.getBoundingClientRect().top;
      
      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        sectionRects.push({
          top: rect.top - containerTop,
          bottom: rect.bottom - containerTop
        });
      });
      
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        logging: false,
        backgroundColor: '#ffffff',
        imageTimeout: 15000,
        removeContainer: true,
        ignoreElements: (el) => {
          return el.tagName === 'IMG' && !(el as HTMLImageElement).complete;
        }
      });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const scale = 2;
      
      // Scale section rects to canvas pixels
      const scaledRects = sectionRects.map(r => ({
        top: r.top * scale,
        bottom: r.bottom * scale
      }));
      
      const scaledHeight = (imgHeight * pdfWidth) / imgWidth;
      
      if (scaledHeight <= pdfHeight) {
        const imgData = canvas.toDataURL('image/jpeg', 0.92);
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, scaledHeight);
      } else {
        const pageHeightPx = (pdfHeight * imgWidth) / pdfWidth;
        let currentY = 0;
        let pageNum = 0;
        
        while (currentY < imgHeight) {
          if (pageNum > 0) pdf.addPage();
          
          const naturalEndY = currentY + pageHeightPx;
          let breakY = Math.min(naturalEndY, imgHeight);
          
          if (naturalEndY < imgHeight) {
            // Find the EARLIEST section that starts on this page and would be CUT
            // We want to break BEFORE it starts (push it to next page)
            let earliestCutSection: {top: number, bottom: number} | null = null;
            
            for (const rect of scaledRects) {
              // Section starts on this page (after current position) and extends beyond natural end
              if (rect.top >= currentY && rect.top < naturalEndY && rect.bottom > naturalEndY) {
                // This section would be cut
                const sectionHeight = rect.bottom - rect.top;
                // Only consider it if it could fit on a single page
                if (sectionHeight < pageHeightPx * 0.95) {
                  // Find the earliest (first) one that would be cut
                  if (!earliestCutSection || rect.top < earliestCutSection.top) {
                    earliestCutSection = rect;
                  }
                }
              }
            }
            
            if (earliestCutSection) {
              // Break before this section, but only if we've used enough page space
              const usedSpace = earliestCutSection.top - currentY;
              const usedPercent = usedSpace / pageHeightPx;
              
              // If we've used at least 25% of the page, break here
              // Otherwise just let it be cut (the section before is probably huge)
              if (usedPercent >= 0.25) {
                breakY = earliestCutSection.top;
              }
            }
          }
          
          const sourceHeight = breakY - currentY;
          
          const pageCanvas = document.createElement('canvas');
          pageCanvas.width = imgWidth;
          pageCanvas.height = Math.ceil(sourceHeight);
          const ctx = pageCanvas.getContext('2d');
          
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
            
            ctx.drawImage(
              canvas,
              0, Math.floor(currentY), imgWidth, Math.ceil(sourceHeight),
              0, 0, imgWidth, Math.ceil(sourceHeight)
            );
            
            const pageImgData = pageCanvas.toDataURL('image/jpeg', 0.92);
            const destHeight = (sourceHeight * pdfWidth) / imgWidth;
            
            // Add a small top margin on continuation pages (not on first page)
            const topMargin = pageNum > 0 ? 5 : 0;
            pdf.addImage(pageImgData, 'JPEG', 0, topMargin, pdfWidth, destHeight);
          }
          
          currentY = breakY;
          pageNum++;
          
          if (pageNum > 50) break;
        }
      }

      const fileName = `${(data.productName || 'blueprint').toLowerCase().replace(/\s+/g, '-')}-blueprint.pdf`;
      pdf.save(fileName);
      setShowPreview(false);
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert(`Failed to generate PDF: ${errorMessage}`);
    } finally {
      setIsGenerating(false);
    }
  }

  function handleClick() {
    setShowPreview(true);
  }

  return (
    <>
      <button
        onClick={handleClick}
        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all hover:scale-105 shadow-lg shadow-violet-500/25"
      >
        <Download className="w-5 h-5" />
        Download PDF Blueprint
      </button>

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="text-lg font-bold text-gray-900">Blueprint Preview</h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={generatePDF}
                  disabled={isGenerating}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      Download PDF
                    </>
                  )}
                </button>
                <button
                  onClick={() => setShowPreview(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            {/* Scrollable Preview */}
            <div className="overflow-auto flex-1 bg-gray-100 p-8">
              {/* The actual PDF content - using inline styles to avoid Tailwind oklab colors */}
              <div
                ref={contentRef}
                data-pdf-content="true"
                style={{ 
                  width: '210mm', 
                  minHeight: '297mm', 
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                  backgroundColor: '#ffffff',
                  margin: '0 auto',
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                }}
              >
                {/* Cover Section */}
                <div 
                  data-pdf-section
                  style={{ 
                    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)`,
                    padding: '60px 50px',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  {/* Decorative circles */}
                  <div 
                    style={{ 
                      position: 'absolute',
                      top: '-80px',
                      right: '-80px',
                      width: '256px',
                      height: '256px',
                      borderRadius: '50%',
                      opacity: 0.2,
                      background: colors.accent 
                    }}
                  />
                  <div 
                    style={{ 
                      position: 'absolute',
                      bottom: '-128px',
                      left: '-64px',
                      width: '320px',
                      height: '320px',
                      borderRadius: '50%',
                      opacity: 0.1,
                      background: '#ffffff' 
                    }}
                  />
                  
                  {/* Logo */}
                  {data.logo?.url && (
                    <div style={{ marginBottom: '24px' }}>
                      <img 
                        src={data.logo.url} 
                        alt="Logo" 
                        crossOrigin="anonymous"
                        style={{
                          width: '80px',
                          height: '80px',
                          borderRadius: '16px',
                          objectFit: 'contain',
                          backgroundColor: 'rgba(255,255,255,0.1)',
                          padding: '8px'
                        }}
                      />
                    </div>
                  )}

                  <div style={{ position: 'relative', zIndex: 10 }}>
                    <div style={{ 
                      display: 'inline-block',
                      padding: '6px 16px',
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      borderRadius: '9999px',
                      color: 'rgba(255,255,255,0.9)',
                      fontSize: '14px',
                      fontWeight: 500,
                      marginBottom: '16px'
                    }}>
                      SaaS Blueprint
                    </div>
                    <h1 style={{ 
                      fontSize: '48px', 
                      fontWeight: 900, 
                      color: '#ffffff', 
                      marginBottom: '16px',
                      lineHeight: 1.1
                    }}>
                      {data.productName || 'Product Blueprint'}
                    </h1>
                    {data.tagline && (
                      <p style={{ 
                        fontSize: '20px', 
                        color: 'rgba(255,255,255,0.9)', 
                        fontWeight: 500,
                        maxWidth: '560px'
                      }}>
                        {data.tagline}
                      </p>
                    )}
                  </div>

                  {/* Stats row */}
                  <div style={{ 
                    position: 'relative', 
                    zIndex: 10, 
                    marginTop: '40px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '16px'
                  }}>
                    {[
                      { label: 'Features', value: data.keyFeatures?.length || 0 },
                      { label: 'Personas', value: data.personas?.length || 0 },
                      { label: 'Competitors', value: data.competitors?.length || 0 },
                      { label: 'AI Insights', value: Object.keys(data.aiInsights || {}).length },
                    ].map((stat, i) => (
                      <div key={i} style={{ 
                        backgroundColor: 'rgba(255,255,255,0.15)',
                        borderRadius: '12px',
                        padding: '16px',
                        textAlign: 'center'
                      }}>
                        <div style={{ fontSize: '30px', fontWeight: 900, color: '#ffffff' }}>{stat.value}</div>
                        <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>{stat.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Content Sections */}
                <div style={{ padding: '48px', display: 'flex', flexDirection: 'column', gap: '40px' }}>
                  {/* The Idea */}
                  {data.idea && (
                    <section data-pdf-section style={{ pageBreakInside: "avoid" }}>
                      <PDFSectionHeader color={colors.primary} title="The Idea" />
                      <p style={{ color: '#374151', fontSize: '18px', lineHeight: 1.7 }}>{data.idea}</p>
                    </section>
                  )}

                  {/* Problem Statement */}
                  {data.problemStatement && (
                    <section data-pdf-section style={{ pageBreakInside: "avoid" }}>
                      <PDFSectionHeader color={colors.secondary} title="Problem Statement" />
                      <div style={{ 
                        padding: '24px',
                        borderRadius: '16px',
                        borderLeft: `4px solid ${colors.accent}`,
                        backgroundColor: `${colors.accent}15`
                      }}>
                        <p style={{ color: '#374151', fontSize: '18px', fontStyle: 'italic' }}>{data.problemStatement}</p>
                      </div>
                    </section>
                  )}

                  {/* Value Proposition */}
                  {data.valueProposition && (
                    <section data-pdf-section style={{ pageBreakInside: "avoid" }}>
                      <PDFSectionHeader color={colors.primary} title="Value Proposition" />
                      <div style={{ 
                        padding: '32px',
                        borderRadius: '16px',
                        textAlign: 'center',
                        background: `linear-gradient(135deg, ${colors.primary}15 0%, ${colors.secondary}15 100%)`
                      }}>
                        <p style={{ fontSize: '20px', fontWeight: 600, color: '#1f2937', lineHeight: 1.6 }}>
                          &ldquo;{data.valueProposition}&rdquo;
                        </p>
                      </div>
                    </section>
                  )}

                  {/* Key Features */}
                  {data.keyFeatures && data.keyFeatures.length > 0 && (
                    <section data-pdf-section style={{ pageBreakInside: "avoid" }}>
                      <PDFSectionHeader color={colors.primary} title="Key Features" />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        {data.keyFeatures.map((feature, i) => (
                          <div 
                            key={i}
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '12px',
                              padding: '16px',
                              borderRadius: '12px',
                              backgroundColor: '#f9fafb'
                            }}
                          >
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#ffffff',
                              fontWeight: 700,
                              fontSize: '14px',
                              flexShrink: 0,
                              background: colors.primary
                            }}>
                              {i + 1}
                            </div>
                            <p style={{ color: '#374151', paddingTop: '4px' }}>{feature}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Target Audience */}
                  {data.targetAudience && (
                    <section data-pdf-section style={{ pageBreakInside: "avoid" }}>
                      <PDFSectionHeader color={colors.secondary} title="Target Audience" />
                      <p style={{ color: '#374151', fontSize: '18px' }}>{data.targetAudience}</p>
                    </section>
                  )}

                  {/* Personas */}
                  {data.personas && data.personas.length > 0 && (
                    <section data-pdf-section style={{ pageBreakInside: "avoid" }}>
                      <PDFSectionHeader color={colors.primary} title="User Personas" />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                        {data.personas.map((persona, i) => (
                          <div 
                            key={i}
                            style={{
                              borderRadius: '16px',
                              overflow: 'hidden',
                              border: '1px solid #e5e7eb'
                            }}
                          >
                            <div style={{ 
                              padding: '16px 20px',
                              background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)`
                            }}>
                              <h4 style={{ fontWeight: 700, color: '#ffffff', fontSize: '18px' }}>{persona.name}</h4>
                              {persona.role && (
                                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>{persona.role}</p>
                              )}
                            </div>
                            <div style={{ padding: '20px', backgroundColor: '#ffffff' }}>
                              {persona.age && (
                                <div style={{ fontSize: '14px', marginBottom: '8px' }}>
                                  <span style={{ color: '#6b7280' }}>Age:</span>{' '}
                                  <span style={{ color: '#374151', fontWeight: 500 }}>{persona.age}</span>
                                </div>
                              )}
                              {persona.techSavviness && (
                                <div style={{ fontSize: '14px', marginBottom: '12px' }}>
                                  <span style={{ color: '#6b7280' }}>Tech Level:</span>{' '}
                                  <span style={{ color: '#374151', fontWeight: 500 }}>{persona.techSavviness}</span>
                                </div>
                              )}
                              {persona.goals && persona.goals.length > 0 && (
                                <div style={{ marginBottom: '12px' }}>
                                  <p style={{ fontSize: '12px', fontWeight: 600, color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Goals</p>
                                  <ul style={{ fontSize: '14px', color: '#4b5563' }}>
                                    {persona.goals.slice(0, 3).map((g, j) => (
                                      <li key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' }}>
                                        <span style={{ color: '#22c55e', marginTop: '2px' }}>✓</span>
                                        {g}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {persona.painPoints && persona.painPoints.length > 0 && (
                                <div>
                                  <p style={{ fontSize: '12px', fontWeight: 600, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Pain Points</p>
                                  <ul style={{ fontSize: '14px', color: '#4b5563' }}>
                                    {persona.painPoints.slice(0, 3).map((p, j) => (
                                      <li key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' }}>
                                        <span style={{ color: '#ef4444', marginTop: '2px' }}>•</span>
                                        {p}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Market Analysis */}
                  {(data.marketSize || (data.competitors && data.competitors.length > 0)) && (
                    <section data-pdf-section style={{ pageBreakInside: "avoid" }}>
                      <PDFSectionHeader color={colors.accent} title="Market Analysis" />
                      
                      {data.marketSize && (
                        <div style={{ 
                          marginBottom: '24px',
                          padding: '20px',
                          backgroundColor: '#fffbeb',
                          borderRadius: '12px',
                          border: '1px solid #fcd34d'
                        }}>
                          <p style={{ fontSize: '14px', fontWeight: 600, color: '#b45309', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Market Size</p>
                          <p style={{ color: '#374151' }}>{data.marketSize}</p>
                        </div>
                      )}

                      {data.competitors && data.competitors.length > 0 && (
                        <div>
                          <p style={{ fontSize: '14px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>Competitors</p>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                            {data.competitors.map((comp, i) => {
                              const isString = typeof comp === 'string';
                              const name = isString ? comp : comp.name;
                              return (
                                <div key={i} style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '12px', textAlign: 'center' }}>
                                  <p style={{ fontWeight: 600, color: '#1f2937' }}>{name}</p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </section>
                  )}

                  {/* Differentiators */}
                  {data.differentiators && data.differentiators.length > 0 && (
                    <section data-pdf-section style={{ pageBreakInside: "avoid" }}>
                      <PDFSectionHeader color={colors.primary} title="Key Differentiators" />
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                        {data.differentiators.map((diff, i) => (
                          <span 
                            key={i}
                            style={{
                              padding: '8px 16px',
                              borderRadius: '9999px',
                              color: '#ffffff',
                              fontWeight: 500,
                              background: colors.primary
                            }}
                          >
                            {diff}
                          </span>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* SWOT Analysis */}
                  {data.aiInsights?.swotAnalysis && (
                    <section data-pdf-section style={{ pageBreakInside: "avoid" }}>
                      <PDFSectionHeader color={colors.primary} title="SWOT Analysis" badge="AI Generated" />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <PDFSwotQuadrant 
                          title="Strengths" 
                          items={data.aiInsights.swotAnalysis.strengths} 
                          color="#22c55e"
                          bgColor="#f0fdf4"
                          icon="✓"
                        />
                        <PDFSwotQuadrant 
                          title="Weaknesses" 
                          items={data.aiInsights.swotAnalysis.weaknesses} 
                          color="#ef4444"
                          bgColor="#fef2f2"
                          icon="−"
                        />
                        <PDFSwotQuadrant 
                          title="Opportunities" 
                          items={data.aiInsights.swotAnalysis.opportunities} 
                          color="#3b82f6"
                          bgColor="#eff6ff"
                          icon="★"
                        />
                        <PDFSwotQuadrant 
                          title="Threats" 
                          items={data.aiInsights.swotAnalysis.threats} 
                          color="#f59e0b"
                          bgColor="#fffbeb"
                          icon="!"
                        />
                      </div>
                      {data.aiInsights.swotAnalysis.overallAssessment && (
                        <div style={{ marginTop: '16px', padding: '20px', backgroundColor: '#f9fafb', borderRadius: '12px' }}>
                          <p style={{ fontSize: '14px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Overall Assessment</p>
                          <p style={{ color: '#374151' }}>{data.aiInsights.swotAnalysis.overallAssessment}</p>
                        </div>
                      )}
                    </section>
                  )}

                  {/* AI Idea Analysis */}
                  {data.aiInsights?.ideaAnalysis && (
                    <section data-pdf-section style={{ pageBreakInside: "avoid" }}>
                      <PDFSectionHeader color={colors.secondary} title="Idea Analysis" badge="AI Generated" />
                      
                      {data.aiInsights.ideaAnalysis.summary && (
                        <p style={{ color: '#374151', marginBottom: '24px' }}>{data.aiInsights.ideaAnalysis.summary}</p>
                      )}

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                        {data.aiInsights.ideaAnalysis.strengths?.length > 0 && (
                          <div style={{ padding: '16px', backgroundColor: '#f0fdf4', borderRadius: '12px' }}>
                            <p style={{ fontSize: '14px', fontWeight: 600, color: '#15803d', marginBottom: '8px' }}>Strengths</p>
                            <ul style={{ fontSize: '14px', color: '#4b5563' }}>
                              {data.aiInsights.ideaAnalysis.strengths.slice(0, 4).map((s, i) => (
                                <li key={i} style={{ marginBottom: '4px' }}>• {s}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {data.aiInsights.ideaAnalysis.concerns?.length > 0 && (
                          <div style={{ padding: '16px', backgroundColor: '#fffbeb', borderRadius: '12px' }}>
                            <p style={{ fontSize: '14px', fontWeight: 600, color: '#b45309', marginBottom: '8px' }}>Concerns</p>
                            <ul style={{ fontSize: '14px', color: '#4b5563' }}>
                              {data.aiInsights.ideaAnalysis.concerns.slice(0, 4).map((c, i) => (
                                <li key={i} style={{ marginBottom: '4px' }}>• {c}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {data.aiInsights.ideaAnalysis.suggestions?.length > 0 && (
                          <div style={{ padding: '16px', backgroundColor: '#eff6ff', borderRadius: '12px' }}>
                            <p style={{ fontSize: '14px', fontWeight: 600, color: '#1d4ed8', marginBottom: '8px' }}>Suggestions</p>
                            <ul style={{ fontSize: '14px', color: '#4b5563' }}>
                              {data.aiInsights.ideaAnalysis.suggestions.slice(0, 4).map((s, i) => (
                                <li key={i} style={{ marginBottom: '4px' }}>• {s}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </section>
                  )}

                  {/* Pricing */}
                  {data.pricing && (
                    <section data-pdf-section style={{ pageBreakInside: "avoid" }}>
                      <PDFSectionHeader color={colors.accent} title="Pricing Strategy" />
                      <div style={{ 
                        padding: '24px',
                        borderRadius: '16px',
                        textAlign: 'center',
                        backgroundColor: `${colors.accent}15`
                      }}>
                        <p style={{ fontSize: '20px', fontWeight: 600, color: '#1f2937', textTransform: 'capitalize' }}>{data.pricing}</p>
                      </div>
                    </section>
                  )}

                  {/* Brand Identity */}
                  <section data-pdf-section style={{ pageBreakInside: "avoid" }}>
                    <PDFSectionHeader color={colors.primary} title="Brand Identity" />
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      {/* Brand Name & Tagline */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                        {data.logo?.url && (
                          <img 
                            src={data.logo.url} 
                            alt="Logo" 
                            crossOrigin="anonymous"
                            style={{
                              width: '96px',
                              height: '96px',
                              borderRadius: '16px',
                              objectFit: 'contain',
                              backgroundColor: '#f9fafb',
                              padding: '8px'
                            }}
                          />
                        )}
                        <div>
                          <h4 style={{ fontSize: '30px', fontWeight: 900, color: colors.primary }}>
                            {data.productName || 'Untitled'}
                          </h4>
                          {data.tagline && (
                            <p style={{ fontSize: '18px', color: '#6b7280', fontStyle: 'italic' }}>{data.tagline}</p>
                          )}
                        </div>
                      </div>

                      {/* Tone */}
                      {data.tone && (
                        <div>
                          <p style={{ fontSize: '14px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Brand Tone</p>
                          <p style={{ color: '#374151' }}>{data.tone}</p>
                        </div>
                      )}

                      {/* Colors */}
                      <div>
                        <p style={{ fontSize: '14px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>Brand Colors</p>
                        <div style={{ display: 'flex', gap: '16px' }}>
                          {Object.entries(colors).map(([name, hex]) => (
                            <div key={name} style={{ textAlign: 'center' }}>
                              <div style={{
                                width: '56px',
                                height: '56px',
                                borderRadius: '12px',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                                border: '1px solid #e5e7eb',
                                background: hex
                              }} />
                              <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px', textTransform: 'capitalize' }}>{name}</p>
                              <p style={{ fontSize: '12px', color: '#9ca3af', fontFamily: 'monospace' }}>{hex}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Font */}
                      {data.brandFont && (
                        <div>
                          <p style={{ fontSize: '14px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Typography</p>
                          <p style={{ fontSize: '24px', fontWeight: 600, color: '#1f2937' }}>{data.brandFont}</p>
                        </div>
                      )}
                    </div>
                  </section>
                </div>

                {/* Footer */}
                <div style={{
                  padding: '24px 48px',
                  borderTop: '1px solid #f3f4f6',
                  backgroundColor: '#fafafa',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div style={{ fontSize: '14px', color: '#9ca3af' }}>
                    Generated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#9ca3af' }}>
                    <span>Created with</span>
                    <span style={{ fontWeight: 600, color: '#7c3aed' }}>Quinn</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function PDFSectionHeader({ color, title, badge }: { color: string; title: string; badge?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
      <div style={{ width: '6px', height: '32px', borderRadius: '9999px', background: color }} />
      <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>{title}</h3>
      {badge && (
        <span style={{ 
          padding: '2px 8px',
          backgroundColor: '#ede9fe',
          color: '#6d28d9',
          fontSize: '12px',
          fontWeight: 500,
          borderRadius: '9999px'
        }}>
          {badge}
        </span>
      )}
    </div>
  );
}

function PDFSwotQuadrant({ 
  title, 
  items, 
  color, 
  bgColor, 
  icon 
}: { 
  title: string; 
  items?: string[]; 
  color: string; 
  bgColor: string; 
  icon: string;
}) {
  return (
    <div style={{ padding: '20px', borderRadius: '12px', background: bgColor }}>
      <h4 style={{ fontWeight: 700, marginBottom: '12px', color }}>{title}</h4>
      <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {(items || []).slice(0, 4).map((item, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '14px', color: '#374151' }}>
            <span style={{ color, marginTop: '2px' }}>{icon}</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
