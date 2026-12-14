# Konverter

Pretvorba prejetih računov (PDF ali slika) v e-račun eSLOG 2.0, ki ga uvozite v Minimaxov Nabiralnik.

Storitev Konverter.si se 1. januarja 2027 ukinja. Tukaj je vse, kar je pretvarjalo račune, da lahko pretvorbo izvajate sami: navodila za jezikovni model, shema podatkov in pretvornik v eSLOG.

## Kako deluje

1. Jezikovni model (Claude, ChatGPT ali drug) prebere račun in vrne podatke v obliki JSON po shemi `prompt/invoice.schema.json`.
2. Pretvornik iz JSON naredi XML eSLOG 2.0.
3. XML preverite s shemo XSD in ga uvozite v Minimaxov Nabiralnik.

## Kaj je v repozitoriju

| Pot | Vsebina |
|---|---|
| `prompt/instructions.md` | Navodila za model (v angleščini, ker tako deluje najbolje) |
| `prompt/invoice.schema.json` | Shema JSON, v kateri model vrne podatke |
| `src/eslog-converter.ts` | Pretvornik JSON v eSLOG 2.0 |
| `src/convert.ts` | Ukaz za pretvorbo datoteke |
| `eslog/` | Shema XSD eSLOG 2.0 in primeri XML |
| `primer/racun.json` | Primer podatkov o računu |
| `SKILL.md` | Veščina za Claude, ki vse to poveže |

## Uporaba s Claude

Repozitorij je hkrati veščina (skill) za Claude.

- Claude Code: `git clone https://github.com/teamniteo/konverter ~/.claude/skills/konverter`
- Aplikacija Claude: prenesite repozitorij kot ZIP in ga naložite med veščine v nastavitvah.

Nato Claudu pošljite račun in ga prosite za XML za Minimax.

## Uporaba z drugim modelom

Modelu podajte `prompt/instructions.md` kot sistemska navodila in `prompt/invoice.schema.json` kot shemo za strukturiran izhod (structured output). Vrnjeni JSON shranite v datoteko in jo pretvorite:

```
node src/convert.ts racun.json > racun.xml
```

## Preverjanje

Pred uvozom preverite, da je XML skladen s shemo eSLOG 2.0:

```
xmllint --noout --schema eslog/eSLOG20_INVOIC_v200.xsd racun.xml
```

Model lahko napačno prebere znesek, datum ali davčno številko. Preden račun potrdite v Minimaxu, podatke primerjajte z izvirnikom.

## Zahteve

- Node.js 22.18 ali novejši
- `xmllint` za preverjanje (na macOS je že nameščen, na Linuxu je v paketu `libxml2-utils`)

## Razvoj

```
npm install
npm test
```

Po spremembi `src/prompt.ts` zaženite `npm run prompt`, ki osveži datoteki v `prompt/`. Test preveri, da se ujemata.

## Specifikacija eSLOG

Specifikacijo eSLOG 2.0 objavlja Gospodarska zbornica Slovenije (GZS). V mapi `eslog/` sta shemi XSD in primeri XML, ki jih pretvornik potrebuje za preverjanje.

## Licenca

MIT, glejte `LICENSE`. Shemi XSD in primeri XML v mapi `eslog/` so del specifikacije eSLOG.
