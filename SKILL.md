---
name: konverter
description: Pretvori prejeti račun (PDF ali sliko) v e-račun eSLOG 2.0 XML za uvoz v Minimaxov Nabiralnik. Uporabi, kadar uporabnik želi račun pretvoriti v eSLOG, XML za Minimax ali e-račun, ali kadar pošlje račun in vpraša, kako ga uvoziti v Minimax.
---

# Račun v eSLOG 2.0

Poti so relativne na mapo te veščine.

## 1. Preberi račun

Preberi celoten dokument, vse strani. Podatke izpiši kot en objekt JSON, ki ustreza shemi `prompt/invoice.schema.json`, in pri tem upoštevaj navodila v `prompt/instructions.md`. Najpomembnejša:

- Zapiši samo, kar je vidno na računu. Česar ni, je `null`. Ne ugibaj.
- Izdajatelj (`supplier`) je tisti, ki je račun izdal; prejemnik (`payee`) je tisti, ki ga plača.
- Vsako postavko zapiši posebej, v istem vrstnem redu kot na računu.
- Datumi v obliki RFC 3339, zneski kot števila brez valute, davčne stopnje v odstotkih (22, ne 0,22), valuta z malimi črkami (`eur`).
- Številske datume beri z dnevom na prvem mestu (30.6.2025 je 30. junij). Slovenske oznake polj, na primer »valuta« ali »zapade« za rok plačila, so naštete v `prompt/instructions.md`.

JSON shrani v datoteko, na primer `racun.json`.

## 2. Pretvori v XML

```
node src/convert.ts racun.json > racun.xml
```

## 3. Preveri XML

```
xmllint --noout --schema eslog/eSLOG20_INVOIC_v200.xsd racun.xml
```

Če preverjanje ne uspe, popravi JSON in ponovi korak 2. Ne popravljaj XML ročno.

## 4. Predaj uporabniku

Uporabniku daj `racun.xml` in mu v kratki tabeli pokaži izdajatelja, številko računa, datum, znesek brez DDV, DDV in skupni znesek, da jih primerja z izvirnikom. XML uvozi v Minimaxov Nabiralnik uporabnik sam.
