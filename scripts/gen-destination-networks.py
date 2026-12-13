#!/usr/bin/env python3
"""Regenerate src/data/destination-networks.ts from the Celitech price list.

Usage (from the repo root):
  pdftotext -layout CELITECH+Price+List_<date>.pdf /tmp/celitech.txt
  curl "$SUPABASE_URL/rest/v1/destinations?select=name,iso_code&is_active=eq.true" \
       -H "apikey: $ANON_KEY" > /tmp/dest.json
  python3 scripts/gen-destination-networks.py /tmp/celitech.txt /tmp/dest.json

RENAME / SPAIN_FIX / MERGE map the supplier's legacy operator names to the
brands travellers know today. Update NETWORKS_AS_OF in the output by hand.
"""
import json, re, sys, unicodedata

txt = open(sys.argv[1]).read().splitlines()
dest = json.load(open(sys.argv[2]))
rows = {}
pat = re.compile(r'^\s*(\d+)\s+(.+?)\s{2,}(.+?)\s{2,}(5G|LTE|3G|4G)\s+[\d.]+')
for line in txt:
    mt = pat.match(line)
    if mt:
        _, name, nets, svc = mt.groups()
        rows[name.strip()] = {'networks': [x.strip() for x in nets.split(',') if x.strip()], 'service': svc}

def norm(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\(.*?\)', '', s)
    return re.sub(r'[^a-z]', '', s)

idx = {norm(k): k for k in rows}
m = {}
for d in dest:
    k = idx.get(norm(d['name']))
    if k:
        m[d['iso_code']] = {'name': d['name'], **rows[k]}
# Retail brand names: the supplier list still uses a few pre-merger/legacy names.
RENAME = {'TMN': 'MEO', 'Avea': 'Türk Telekom', 'AVEA': 'Türk Telekom', 'OPTUS': 'Optus',
          'Telecom Italia': 'TIM', 'VIP-NET': 'A1', 'Sonofon': 'Telenor', 'TDC Mobil': 'TDC',
          'Hi3G': '3', 'Salt (d.orange)': 'Salt', 'Vodafone (d. Libertel)': 'Vodafone',
          'JT (Jersey) Limited': 'JT', 'Airtel (Zain)': 'Airtel', 'Sky Mobile (Beeline)': 'Beeline',
          'Beeline (K-MOBILE)': 'Beeline', 'Orange (Vox)': 'Orange', 'Beeline (VimpelCom)': 'Beeline',
          'Mobile Telecom Co (Zain)': 'Zain', 'Beeline (Unitel)': 'Beeline', 'Veon (d. Beeline)': 'Cellfie',
          'Meteor': 'eir', 'Sonera': 'Telia', 'AS EMT': 'Telia', 'Omnitel': 'Telia', 'TELE2': 'Tele2',
          'Telefonica O2': 'O2', 'Meditel': 'Orange', 'Velcom': 'A1', 'DTAC': 'dtac', 'UMC': 'Vodafone Ukraine',
          'Astelit': 'lifecell', 'Oreedoo': 'Ooredoo', 'VIP': 'A1', 'Landsiminn': 'Síminn',
          'Grameen': 'Grameenphone', 'Otecel': 'Movistar', 'Voxtel': 'Orange', 'Movil': 'Entel',
          'Nuevatel PC': 'Viva', 'Telcel': 'Tigo', 'WIND': 'WindTre', 'Wind': 'WindTre'}
DROP = {('DE', 'E-Plus'), ('AT', 'Orange')}  # merged into O2 Germany / Drei (3) Austria
SPAIN_FIX = {('ES', 'Telefonica'): 'Movistar', ('CZ', 'Telefonica'): 'O2', ('GR', 'Wind'): 'Nova',
             ('HR', 'Tele2'): 'Telemach', ('UA', 'Veon'): 'Kyivstar', ('IN', 'Vodafone'): 'Vi (Vodafone Idea)'}
MERGE = {('MY', 'Celcom'): 'CelcomDigi', ('MY', 'DiGi'): 'CelcomDigi'}
out = {}
for iso, v in sorted(m.items()):
    nets = []
    for n in v['networks']:
        if (iso, n) in DROP: continue
        n = MERGE.get((iso, n)) or SPAIN_FIX.get((iso, n)) or RENAME.get(n, n)
        if n not in nets: nets.append(n)
    out[iso] = (nets, v['service'])
regions = {'AFRICA': 16, 'ASIA': 15, 'EUROPE': 44, 'EURMED': 41, 'LATAM': 9, 'CARIBBEAN': 35,
           'MENA': 12, 'OCEANIA': 2, 'GLOBAL': 77, 'GLOBAL2': 51, 'GLOBAL3': 104}
lines = ["/**",
 " * Partner mobile networks and top network generation per destination, keyed",
 " * by `destinations.iso_code`. Source: CELITECH API price list effective",
 " * 2026-05-01 (repo root PDF), with legacy operator names mapped to today's",
 " * retail brands (TMN→MEO, Avea→Türk Telekom, Sonera→Telia, Meteor→eir, …)",
 " * and corporate suffixes dropped.",
 " *",
 " * Shown on destination pages and in /llms.txt because \"which network does the",
 " * eSIM use in X\" is one of the most common pre-purchase questions and a fact",
 " * AI answer engines quote. Regenerate when Celitech publishes a new list.",
 " */",
 "export type NetworkGeneration = '5G' | 'LTE' | '3G';",
 "",
 "export interface DestinationNetwork {",
 "  networks: readonly string[];",
 "  generation: NetworkGeneration;",
 "}",
 "",
 "export const NETWORKS_AS_OF = '2026-05-01';",
 "",
 "export const DESTINATION_NETWORKS: Readonly<Record<string, DestinationNetwork>> = {"]
for iso, (nets, svc) in out.items():
    key = iso if iso.isidentifier() else json.dumps(iso)
    lines.append(f"  {key}: {{ networks: {json.dumps(nets, ensure_ascii=False)}, generation: '{svc}' }},")
lines += ["};", "",
 "/** Country count for the multi-country plans whose name does not say it. */",
 "export const REGION_COUNTRY_COUNT: Readonly<Record<string, number>> = {"]
for k, v in regions.items(): lines.append(f"  {k}: {v},")
lines += ["};", "",
 "export function getDestinationNetwork(isoCode: string): DestinationNetwork | null {",
 "  return DESTINATION_NETWORKS[isoCode] ?? null;",
 "}", ""]
open('src/data/destination-networks.ts', 'w').write('\n'.join(lines))
print(len(out))
