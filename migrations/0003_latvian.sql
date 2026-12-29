ALTER TABLE clips ADD COLUMN latvian TEXT CHECK (latvian IS NULL OR json_valid(latvian));
ALTER TABLE episodes ADD COLUMN latvian TEXT CHECK (latvian IS NULL OR json_valid(latvian));

CREATE TABLE latvian_topics (
	slug TEXT PRIMARY KEY,
	name TEXT NOT NULL
) STRICT;

UPDATE clips SET latvian = '{"title": "Pelnīšanas muskulis", "subtitle": "Vai tu spētu nopelnīt bez CV?", "description": "Uzņēmējs Andris Lanka reiz Valteram Vestmanim teica, ka naudas pelnīšana ir muskulis, kas bez slodzes atrofējas. Viņa tests: darba vairs nav, mantas pārdot nevar un CV izsūtīt arī ne – kā tu nopelnīsi iztiku? Pēc tam Valters šo prasmi salīdzina ar to, kā banka vērtēja viņa paša hipotekārā kredīta pieteikumu.", "points": ["Uzņēmēji un pašnodarbinātie jau ir atraduši vismaz vienu veidu, kā nopelnīt. Daudzi citi prot tikai nosūtīt CV.", "Valters 2026. gadā nopirka māju, un viena banka viņam piedāvāja kredītu, kas bija krietni mazāks par viņa gada ienākumiem.", "Banka viņa dividendes uzskatīja par riskantākām nekā fiksētu algu.", "Viņam tas šķiet dīvaini: cilvēks, kurš prot atrast klientu un saņemt samaksu, tiek uzskatīts par riskantāku."]}' WHERE slug = 'the-earning-muscle';
UPDATE clips SET latvian = '{"title": "Vispirms personīgi", "subtitle": "Valtera Vestmaņa vēlējums 2027. gadam", "description": "Gada noslēgumā Valters Vestmanis izsaka savu vēlējumu katram latvietim. Vārdkopā „personīgās finanses” cilvēki pieķeras otrajam vārdam: ko pirkt, cik tas nopelnīs, kura metode ir pareizā. Viņš uzskata, ka noteicošajam jābūt pirmajam vārdam, jo strādā tas plāns, kas veidots ap tavu dzīvi.", "points": ["Vienas pareizas pieejas nav. Tas, kas der, ir atkarīgs no tava rakstura, pieredzes, situācijas un mērķiem.", "Atlikt naudu uz labu laimi ir tas pats, kas sporta zālē apstaigāt visus trenažierus un cerēt uz labāko.", "Jebkura saprātīga programma ir labāka par nekādu, un vēl labāka ir tā, kas sākas no vietas, kur esi tagad.", "Darīt kaut ko ir labāk nekā nedarīt neko. Darīt ar mērķi ir vēl labāk."]}' WHERE slug = 'personal-first';
UPDATE clips SET latvian = '{"title": "Nauda viena iemesla dēļ", "subtitle": "Jānis Skutelis par to, kam vajadzīga nauda", "description": "Jānis Skutelis skaidro, kāpēc bija vērts atkāpties no korporatīvo pasākumu vadīšanas, lai gan par to labi maksā. Skutelim nauda ir vajadzīga viena iemesla dēļ: lai nebūtu jādomā par to, ka nauda ir vajadzīga. Valters Vestmanis piekrīt un stāsta, cik daudz brīvības var dot drošības spilvens.", "points": ["Korporatīvie pasākumi prasīja daudz spēka un nervu, bet pretī deva maz izaicinājuma un gandarījuma.", "Aktiermākslas studentam tie paši pasākumi var ļoti palīdzēt, jo samaksā par brīvību mācīties.", "Abi jūtas labi uz skatuves un neveikli vieglās sarunās ārpus tās.", "Ar uzkrājumu aptuveni sešu mēnešu algas apmērā sliktu darbu ir vieglāk paciest, jo zini, ka vari aiziet."]}' WHERE slug = 'money-for-one-reason';

UPDATE episodes SET latvian = '{"short": "2026. gada mācības", "chapters": ["Gada atskats", "Veselības paradumi", "Drošība internetā", "Partnerības", "Jaunie miljonāri", "Lielāki uzkrājumi", "Cik ir gana", "Pelnītspēja", "Vēlējumi 2027. gadam"]}' WHERE slug = 'year-end-2026';
UPDATE episodes SET latvian = '{"short": "Jānis Skutelis", "chapters": ["Neveikli uz skatuves", "Teātris, kino, stendaps", "Par ko maksā vislabāk", "Mākslinieks kā uzņēmējs", "Kam vajadzīga nauda", "Stendapa slīpēšana", "Izpārdots teātris", "Ko atstāj lomas", "Naudas paradumi", "Noslēguma jautājums"]}' WHERE slug = 'janis-skutelis';

INSERT INTO latvian_topics (slug, name) VALUES ('money', 'Nauda');
INSERT INTO latvian_topics (slug, name) VALUES ('business', 'Bizness');
INSERT INTO latvian_topics (slug, name) VALUES ('work', 'Darbs');
INSERT INTO latvian_topics (slug, name) VALUES ('creativity', 'Radošums');
INSERT INTO latvian_topics (slug, name) VALUES ('goals', 'Mērķi');
INSERT INTO latvian_topics (slug, name) VALUES ('habits', 'Paradumi');
INSERT INTO latvian_topics (slug, name) VALUES ('mindset', 'Domāšana');
INSERT INTO latvian_topics (slug, name) VALUES ('planning', 'Plānošana');
INSERT INTO latvian_topics (slug, name) VALUES ('writing', 'Rakstīšana');
INSERT INTO latvian_topics (slug, name) VALUES ('learning', 'Mācīšanās');
INSERT INTO latvian_topics (slug, name) VALUES ('latvia', 'Latvija');
