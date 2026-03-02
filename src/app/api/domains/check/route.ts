import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// GoDaddy API credentials - add these to your .env.local
const GODADDY_API_KEY = process.env['GODADDY_API_KEY'];
const GODADDY_API_SECRET = process.env['GODADDY_API_SECRET'];
const GODADDY_API_URL = 'https://api.godaddy.com/v1';

// Common professional TLDs to check
const TLDS_TO_CHECK = ['.com', '.io', '.co', '.app', '.dev', '.ai'];

interface DomainResult {
  domain: string;
  tld: string;
  available: boolean;
  price?: number;
  currency?: string;
  purchaseUrl?: string;
}

interface DomainCheckResponse {
  name: string;
  domains: DomainResult[];
  bestOption?: DomainResult;
}

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { names } = body as { names: string[] };

    if (!names || !Array.isArray(names) || names.length === 0) {
      return NextResponse.json({ error: 'Names array required' }, { status: 400 });
    }

    // Sanitize names for domain checking
    const sanitizedNames = names.map(name => 
      name.toLowerCase()
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
    ).filter(name => name.length >= 2 && name.length <= 63);

    const results: DomainCheckResponse[] = [];

    for (const name of sanitizedNames) {
      const domainResults = await checkDomainsForName(name);
      const availableDomains = domainResults.filter(d => d.available);
      
      results.push({
        name,
        domains: domainResults,
        bestOption: availableDomains.find(d => d.tld === '.com') || availableDomains[0],
      });
    }

    return NextResponse.json({ success: true, data: results });
  } catch (error) {
    console.error('Domain check error:', error);
    return NextResponse.json(
      { error: 'Failed to check domains' },
      { status: 500 }
    );
  }
}

async function checkDomainsForName(name: string): Promise<DomainResult[]> {
  // If GoDaddy API is configured, use it for accurate pricing
  if (GODADDY_API_KEY && GODADDY_API_SECRET) {
    return checkWithGoDaddy(name);
  }
  
  // Fallback to DNS-based check (no pricing)
  return checkWithDNS(name);
}

async function checkWithGoDaddy(name: string): Promise<DomainResult[]> {
  const results: DomainResult[] = [];
  
  try {
    // Check availability for all TLDs at once
    const domains = TLDS_TO_CHECK.map(tld => `${name}${tld}`);
    
    const response = await fetch(
      `${GODADDY_API_URL}/domains/available?checkType=FAST`,
      {
        method: 'POST',
        headers: {
          'Authorization': `sso-key ${GODADDY_API_KEY}:${GODADDY_API_SECRET}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(domains),
      }
    );

    if (!response.ok) {
      console.error('GoDaddy API error:', await response.text());
      return checkWithDNS(name);
    }

    const data = await response.json();
    
    for (const domain of data.domains || []) {
      const tld = '.' + domain.domain.split('.').pop();
      results.push({
        domain: domain.domain,
        tld,
        available: domain.available,
        price: domain.price ? domain.price / 1000000 : getPriceEstimate(tld),
        currency: domain.currency || 'USD',
        purchaseUrl: `https://www.godaddy.com/domainsearch/find?checkAvail=1&domainToCheck=${domain.domain}`,
      });
    }
  } catch (error) {
    console.error('GoDaddy check failed:', error);
    return checkWithDNS(name);
  }

  return results;
}

async function checkWithDNS(name: string): Promise<DomainResult[]> {
  const results: DomainResult[] = [];
  
  // Use Promise.allSettled for parallel checks
  const checks = TLDS_TO_CHECK.map(async (tld) => {
    const domain = `${name}${tld}`;
    const available = await isDomainAvailable(domain);
    
    return {
      domain,
      tld,
      available,
      price: getPriceEstimate(tld),
      currency: 'USD',
      purchaseUrl: `https://www.godaddy.com/domainsearch/find?checkAvail=1&domainToCheck=${domain}`,
    };
  });

  const settled = await Promise.allSettled(checks);
  
  for (const result of settled) {
    if (result.status === 'fulfilled') {
      results.push(result.value);
    }
  }

  return results;
}

async function isDomainAvailable(domain: string): Promise<boolean> {
  try {
    // Use DNS lookup via Cloudflare's DNS-over-HTTPS
    const response = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${domain}&type=A`,
      {
        headers: { 'Accept': 'application/dns-json' },
      }
    );

    if (!response.ok) {
      // If DNS check fails, assume potentially available
      return true;
    }

    const data = await response.json();
    
    // If there's no answer and no SOA record, domain might be available
    // This is a rough heuristic - GoDaddy API is more accurate
    if (!data.Answer && data.Status === 3) {
      return true;
    }
    
    return !data.Answer;
  } catch {
    // On error, assume potentially available
    return true;
  }
}

function getPriceEstimate(tld: string): number {
  // Rough price estimates in USD (first year)
  const prices: Record<string, number> = {
    '.com': 12.99,
    '.io': 39.99,
    '.co': 29.99,
    '.app': 14.99,
    '.dev': 12.99,
    '.ai': 79.99,
  };
  return prices[tld] || 19.99;
}
