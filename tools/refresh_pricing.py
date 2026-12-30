"""Check the configured public reference. Never infer new-year tariffs or send client form data.
Run in GitHub Actions or manually: python tools/refresh_pricing.py
A failed/ambiguous fetch leaves the previous snapshot and date unchanged and fails the job.
"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.request import Request,urlopen
import datetime,json,re
ROOT=Path(__file__).resolve().parents[1]
class Text(HTMLParser):
 def __init__(self):super().__init__();self.parts=[]
 def handle_data(self,data):self.parts.append(data)
def extract_rate(html):
 p=Text();p.feed(html);text=re.sub(r'\s+',' ',' '.join(p.parts)).translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩','01234567890123456789'))
 if '1405' not in text:raise ValueError('Configured tariff year was not found')
 # Restrict extraction to an explicit base-hour sentence; no general price scraping.
 chunks=re.findall(r'نرخ پایه هر ساعت خدمات فناوری اطلاعات.{0,160}?ریال',text)
 rates=set()
 for chunk in chunks:
  m=re.search(r'به\s+([0-9][0-9,٬]*)\s+ریال',chunk)
  if m:rates.add(int(m[1].replace(',','').replace('٬','')))
  elif re.search(r'به\s+5\s+میلیون و\s+760\s+هزار ریال',chunk):rates.add(5760000)
 if len(rates)!=1:raise ValueError('Ambiguous or unsupported price; manual source review required')
 rate=rates.pop()
 if not 100000<=rate<=1000000000 or rate%10:raise ValueError('Invalid rial rate')
 return rate

def main():
 path=ROOT/'assets/pricing.json';data=json.loads(path.read_text());today=datetime.datetime.now(datetime.timezone.utc).date()
 if today>datetime.date.fromisoformat(data['validUntil']):raise RuntimeError('Reference year expired: review official new-year tariffs before updating')
 url=data['sourceUrl']
 if not url.startswith('https://eghtesaddigital.com/18452/'):raise ValueError('Source not in configured allowlist')
 with urlopen(Request(url,headers={'User-Agent':'GangstersCity-TariffCheck/1.0'}),timeout=30) as response:
  if 'text/html' not in response.headers.get('Content-Type',''):raise ValueError('Unexpected response format')
  html=response.read(2000000).decode('utf-8')
 rate=extract_rate(html);data.update(baseHourlyRial=rate,baseHourlyToman=rate//10,sourceCheckedAt=today.isoformat())
 path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n');print('Reference report checked:',today,'base toman:',rate//10)
if __name__=='__main__':main()
