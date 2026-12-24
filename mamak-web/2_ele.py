"""Web sitesi gorunmeyen, cep telefonu olan bagimsiz isletmeleri secer, sektorler ve puanlar."""
import json,re,collections as C
D=json.load(open('veri/mamak.json'))
def low(s): return s.replace('İ','i').replace('I','ı').lower().replace('\u0307','')
def nums(r): return [n for n in (re.sub(r'\D','',p)[-10:] for p in r['phones'] or []) if len(n)==10]
SOCIAL=('instagram.com','facebook.com','fb.com','wa.me','twitter.com','x.com','youtube.com','tiktok.com','linktr.ee','fbf.bz','whatsapp.com')
def own(r): return [u for u in r['websites'] or [] if not any(s in u.lower() for s in SOCIAL)]
# once isim, sonra kategori
NAME=[
('disla','komagene|bellona|istikbal|yataş|remax|re/max|century ?21|coldwell|turyap|mondi|doğtaş|kelebek mobilya|bridgestone|lassa|petlas|michelin|pirelli|goodyear|arçelik|beko|vestel|bosch|siemens|turkcell|vodafone|türk ?telekom|a101|a 101|bim |şok market|migros|domino|burger king|hacıoğlu|oses|tavuk dünyası|winsa|egepen|pimapen|english home|madame coco|lc waikiki|defacto|flo |aras kargo|yurtiçi|mng|ptt|sürat kargo|simit sarayı|waterforever|allianz|axa|anadolu sigorta|bosch car'),
('matbaa','reklam|tabela|matbaa'),('muzik','müzik|saz |bağlama|gitar|piyano|enstrüman'),('mobilya','perde'),
('galeri','rent ?a ?car|araç kiralama|oto galeri|rentacar|rentecar|oto alım satım|oto kiralama'),
('disla','rukye|hacamat|polplast|petrol|akaryakıt|benzin|derneg|vakfi|tekel|tütün|tobacco|nargile|alkol|bira|pub|cami|mosque|park[ıi]$|parkı|belediye|muhtar|okulu|lisesi|ilkokul|ortaokul|dernek|derneği|vakfı|vakıf|taraftar|avukat|hukuk|eczane|hastane|sağlık ocağı|aile sağlığı|bankası|bank |karakol|apartman|sitesi|sokak no|mahallesi .*no:|kaymakam|parti |masaj|masöz|escort|bahis|iddaa|ganyan|silah|psikolog|diyetisyen|doktor|dr\\.|uzm\\.|op\\.|mevki|durağı|kız yurdu'),
('veteriner','veteriner|vet '),('pet',r'\bpet|pet ?shop|pet |akvaryum|kuş |mama '),
('lastikoto','lastik|oto yıkama|oto kuaför|araç kuaför'),
('kuafor','kuaf|berber|barber|hair|saç|coiff|erkek bakım'),
('guzellik','güzellik|beauty|nail|tırnak|lash|kirpik|epilasyon|lazer|estetik|make ?up|cilt|dövme|tattoo|studyo güzel'),
('emlak','emlak|gayrimenkul|real estate|remax|re/max'),
('nakliye','nakliy|kargo|taşımacılık|lojistik|kurtarma|çekici'),
('temizlik','halı yıkama|temizlik|kuru temizleme|koltuk yıkama|çamaşır'),
('organizasyon',r'fotoğraf|\bfoto|photo'),
('lastikoto',r'lastik|\boto |otomotiv|rot |balans|egzoz|kaporta|araç|garage|garaj|auto|motor|jant|akü'),
('galeri','rent ?a ?car|araç kiralama|oto galeri|rentacar'),
('firin','fırın|unlu mamul|pasta|börek|tatlı|baklava|simit|ekmek|dondurma|çikolata|cake|waffle'),
('kasap','kasap|et market|kasab|şarküteri'),
('restoran','kebap|kebab|pide|döner|lokanta|restoran|restaurant|köfte|çiğ ?köfte|dürüm|ocakbaşı|ciğer|pizza|burger|tavuk|balık|mangal|aspava|kokoreç|mantı|tantuni|çorba|sofra|mutfak|ev yemek'),
('cafe','cafe|kafe|coffee|kahve|kıraathane|çay evi|çay bahçesi'),
('cicek','çiçek|flower|fidan|peyzaj'),
('kuyum','kuyum|gümüş|takı|jewel|altın|saat '),
('organizasyon','organizasyon|düğün|davet|nikah|balon|event|kına|wedding|fotoğraf|foto|photo|müzik|gelinlik|prodüksiyon'),
('spor','spor|fitness|gym|pilates|yoga|kick|boks|dans|jimnastik|fit$'),
('egitim','kreş|anaokul|kurs|eğitim|akademi|dershane|etüt|sürücü|gündüz bakım'),
('elektronik','cep |gsm|telefon|iphone|bilgisayar|elektronik|teknik servis|kamera|güvenlik sis|computer|iletişim'),
('usta','isi sistem|ısı |ısıtma|tesisat|elektrik|çilingir|anahtar|kombi|klima|beyaz eşya servis|tamir|su kaçağı|doğalgaz|petek'),
('insaat','[iı]nşaat|yapı|dekor|tadilat|boya|alçıpan|cam balkon|pvc|mimar|demir|çelik|mermer|parke|alüminyum|yalıtım|çatı|kapı|asansör|hırdavat|cam |panjur|perde|akrilik'),
('mobilya','mobilya|koltuk|döşeme|masa|sandalye|yatak|furniture|avize|spot|ikinci el|2\\.el|antika|home|halı|züccaciye|zuccaciye|çeyiz|ev tekstil'),
('matbaa','matbaa|reklam|tabela|baskı|kırtasiye|fotokopi|kitap|ajans|yayın|promosyon|ambalaj'),
('giyim','giyim|butik|moda|tekstil|ayakkabı|çanta|tesettür|bebe|kids|wear|outlet|iç çamaşır|terzi|triko|eşarp'),
('market',' su$|market|bakkal|manav|gıda|kuruyemiş|süt|yöresel|şarküteri|baharat|aktar|bal |su bayi|organik'),
('danisman','sigorta|muhasebe|mali müşavir|danışmanlık|turizm|tur |seyahat|yazılım|finans'),
]
CAT={}
def m(s,c):
    for x in c.split(): CAT[x]=s
m('kuafor','hair_salon barber');m('guzellik','beauty_salon nail_salon tattoo_and_piercing weight_loss_center')
m('emlak','real_estate_agent real_estate_service property_management')
m('mobilya','furniture_store home_goods_store linen_store carpet_store mattress_store second_hand_store furniture_assembly')
m('restoran','restaurant turkish_restaurant fast_food_restaurant diner pizza_restaurant halal_restaurant steakhouse doner_kebab_restaurant chicken_restaurant buffet_restaurant middle_eastern_restaurant barbecue_restaurant seafood_restaurant breakfast_and_brunch_restaurant')
m('cafe','cafe coffee_shop tea_room smoothie_juice_bar');m('firin','bakery ice_cream_shop dessert_shop chocolatier bagel_shop')
m('kasap','butcher_shop delicatessen');m('market','grocery_store convenience_store organic_grocery_store specialty_foods_store produce_store bottled_water_company')
m('lastikoto','automotive_service automotive_repair auto_parts_store tire_dealer_and_repair auto_detailing car_wash auto_restoration_service auto_body_shop motorcycle_repair car_window_tinting auto_company')
m('galeri','auto_dealer car_rental_service auto_leasing')
m('giyim','clothing_store womens_clothing_store mens_clothing_store childrens_clothing_store second_hand_clothing_store shoe_store bridal_shop lingerie_store sewing_and_alterations')
m('kuyum','jewelry_store jewelry_and_watches_manufacturer');m('cicek','flowers_and_gifts_store nursery_and_gardening_store')
m('pet','pet_store aquatic_pet_store aquarium pet_breeder');m('veteriner','veterinarian')
m('spor','gym sport_or_fitness_facility');m('egitim','preschool education specialty_school driving_school')
m('organizasyon','party_and_event_planning wedding_planning event_photography_service party_supply_store ')
m('muzik','music_production musical_instrument_store music_school');m('temizlik','carpet_cleaning dry_cleaning home_cleaning cleaning_service');m('nakliye','freight_and_cargo_service')
m('usta','appliance_repair_service key_and_locksmith electrician handyman plumbing hvac_service')
m('insaat','building_or_construction_service building_supply_store contractor home_improvement_store hardware_store windows_installation glass_and_mirror_sales_service roofing excavation_service hardware_home_and_garden_store')
m('elektronik','electronics_store mobile_phone_store it_service_and_computer_repair computer_store appliance_store telecommunications_company')
m('matbaa','printing_service bookstore advertising_agency packing_supply_store office_supply_store business_office_supplies_and_stationery educational_supply_store')
m('danisman','insurance_agency travel_service accountant professional_service information_technology_company')
def sektor(r):
    n=' '+low(r['names']['primary'])+' '
    for s,p in NAME:
        if re.search(p.replace('$',' $'),n): return None if s=='disla' else s
    return CAT.get((r['taxonomy'] or {}).get('primary'))
MOB=re.compile(r'5[03459]\d{8}$')
webphones={n for r in D if own(r) for n in nums(r)}
webnames={low(r['names']['primary']).strip() for r in D if own(r)}
cnt=C.Counter(n for r in D for n in set(nums(r)))
W=dict(emlak=9,organizasyon=9,insaat=9,mobilya=8,guzellik=8,usta=8,temizlik=8,nakliye=8,galeri=8,egitim=8,veteriner=8,lastikoto=7,kuafor=7,spor=7,restoran=7,firin=6,cicek=7,giyim=6,kuyum=6,matbaa=7,muzik=7,danisman=7,elektronik=6,pet=6,cafe=6,kasap=5,market=3)
S=C.Counter();out={}
for r in D:
    if own(r): S['kendi sitesi var']+=1;continue
    mb=[n for n in nums(r) if MOB.match(n)]
    if not mb: S['cep telefonu yok']+=1;continue
    if r['operating_status'] in('closed','permanently_closed'): S['kapali']+=1;continue
    if (r['brand'] or {}).get('names') and r['brand']['names'].get('primary'): S['zincir/marka']+=1;continue
    if any(n in webphones for n in nums(r)) or low(r['names']['primary']).strip() in webnames: S['ayni isim/telefon baska kayitta siteli']+=1;continue
    if cnt[mb[0]]>3: S['ilan/spam numara']+=1;continue
    if r['confidence']<.5: S['guven puani dusuk']+=1;continue
    s=sektor(r); nm=re.sub(r'\s+',' ',r['names']['primary']).strip(' .-|')
    if not s or not re.search('[a-zA-ZçğıöşüÇĞİÖŞÜ]{3}',nm) or re.search(r'0?5\d\d[ -]?\d{3}',nm): S['uygun olmayan kategori']+=1;continue
    a=r['addresses'][0] if r['addresses'] else {}
    adr=re.sub(r'\s+',' ',a.get('freeform') or '').strip()
    if len(adr)<5 or low(adr) in('teslimat','ankara','mamak','mamak ankara'): adr=''
    soc=(r['socials'] or [])+[u for u in r['websites'] or [] if 'instagram' in u]
    ig=any('instagram' in u for u in soc)
    p=round(W[s]*5+r['confidence']*35+(8 if adr else 0)+(7 if ig else 0)); p=min(p,99)
    k=dict(ad=nm,s=s,tel=mb[0],adr=adr,lat=round(r['lat'],5),lon=round(r['lon'],5),guven=round(r['confidence'],2),sosyal=soc[:2],puan=p)
    if mb[0] in out: S['tekrar']+=1
    if mb[0] not in out or out[mb[0]]['puan']<p: out[mb[0]]=k
L=[];gor=set()
for k in sorted(out.values(),key=lambda k:-k['puan']):
    a=(low(k['ad']),tuple(k['sosyal'][:1]))
    if a in gor: S['tekrar']+=1;continue
    gor.add(a);L.append(k)
TR=str.maketrans('çğıöşüâîû','cgiosuaiu')
seen=C.Counter()
for k in L:
    g=re.sub('[^a-z0-9]+','-',low(k['ad']).translate(TR)).strip('-')[:45] or 'isletme'
    seen[g]+=1; k['id']=g+(f'-{seen[g]}' if seen[g]>1 else '')
json.dump(L,open('veri/adaylar.json','w'),ensure_ascii=False)
json.dump(dict(toplam=len(D),aday=len(L),elenen=S),open('veri/ozet.json','w'),ensure_ascii=False)
print(len(D),len(L),dict(S)); print(C.Counter(k['s'] for k in L).most_common())
