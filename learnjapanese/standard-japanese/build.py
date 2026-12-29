"""Build the online and standalone editions of the 24-lesson reader."""
import argparse
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
PUNCT = '。、「」？！…'
MORA = re.compile('[ぁ-ゖー][ぁぃぅぇぉゃゅょ]?')
def data(name):
    return json.loads((SRC/'data'/f'{name}.json').read_text(encoding='utf-8'))

def encoded(path):
    return base64.b64encode(path.read_bytes()).decode('ascii')

def dumps(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')

roman = {}
for s in ('あいうえお a i u e o','かきくけこ ka ki ku ke ko','さしすせそ sa shi su se so',
    'たちつてと ta chi tsu te to','なにぬねの na ni nu ne no','はひふへほ ha hi fu he ho',
    'まみむめも ma mi mu me mo','やゆよ ya yu yo','らりるれろ ra ri ru re ro','わをん wa o n',
    'がぎぐげご ga gi gu ge go','ざじずぜぞ za ji zu ze zo','だぢづでど da ji zu de do',
    'ばびぶべぼ ba bi bu be bo','ぱぴぷぺぽ pa pi pu pe po'):
    letters,*sounds=s.split()
    roman.update(zip(letters,sounds,strict=True))
for k in 'きしちにひみりぎじびぴ':
    prefix={'し':'sh','ち':'ch','じ':'j'}.get(k,roman[k][:-1]+'y')
    for tiny,sound in zip('ゃゅょぇ','auoe'):
        roman[k+tiny]=prefix+sound
roman.update({'ふぇ':'fe','ふぁ':'fa','でぃ':'di','てぃ':'ti'})

def spell(read):
    moras=MORA.findall(read)
    assert ''.join(moras)==read.rstrip(PUNCT),read
    prev=''
    for k,h in enumerate(moras):
        long=(h=='ー' or (h=='う' and prev in ('o','u')) or (h=='い' and prev in ('i','e'))
            or (h=='あ' and prev=='a') or (h=='え' and prev=='e') or (h=='お' and prev=='o'))
        # These loanwords retain separate vowels in the recorded pronunciation.
        if read.rstrip(PUNCT) in ('すぺいんご','ぼうりんぐ') and h in 'いう':
            long=False
        if h=='っ':
            r=roman[moras[k+1]][0] if k+1<len(moras) else '·'
        elif long:
            r=prev
        else:
            r=roman[h]
        prev=r[-1]
        yield h,r,int(long)

def extract(clip):
    # VOICEVOX rounds at 256 samples/frame before and after scaling speed.
    frame_rate=24000/256
    def frames(sec):
        return round(round((sec or 0)*frame_rate)/.90)
    t=frames(.10)
    beats=[]
    for phrase in json.loads(clip.with_suffix('.json').read_text(encoding='utf-8')):
        accent=phrase['accent']
        for i,beat in enumerate(phrase['moras']):
            high=i==0 if accent==1 else 0<i<accent
            start=t
            t+=frames(beat['consonant_length'])+frames(beat['vowel_length'])
            beats.append({'start':round(start*1000/frame_rate),'end':round(t*1000/frame_rate),'high':int(high),
                'new':int(i==0),'sound':beat['text'],'soft':beat['vowel'] in ['I','U']})
        if phrase['is_interrogative'] and phrase['moras'][-1]['pitch']:
            t+=frames(.15)
            beats[-1]['end']=round(t*1000/frame_rate)
        if phrase['pause_mora']:
            t+=frames(phrase['pause_mora']['vowel_length'])
    return beats

def unpack(row,key,glossary,sound):
    label,text,kana,zh=row
    clip=SRC/'voice'/'timing'/key
    beats=extract(clip)
    sequence=[]
    terms=[]
    for j,(token,read) in enumerate(zip(text.split('|'),kana.split('|'),strict=True)):
        word=token.rstrip(PUNCT)
        assert word in glossary,(word,key)
        terms.append([word,token[len(word):]])
        for h,r,long in spell(read):
            point=beats[len(sequence)]
            lit=''.join(chr(ord(ch)-96) if ch!='ー' else ch for ch in point['sound'])
            assert h==lit or (h=='ー' and lit in 'あいうえお') or (h,lit) in [('い','え'),('う','お'),('づ','ず')],(key,h,lit)
            sequence.append([h,r,j,point['start'],point['end'],point['high'],point['new'],long,int(point['soft'])])
    assert len(sequence)==len(beats) and sequence and zh,key
    sound[key]=encoded(ROOT/'audio'/f'{key}.mp3')
    return dict(id=key,who=label,words=terms,ja=text.replace('|',''),zh=zh,beats=sequence)

def collect(glossary):
    lessons=[]
    sound={}
    initial=['でむかえ','かぞくのしゃしん','ほてるのしゅうへん','かいしゃのばしょ']
    for i in range(1,25):
        l=data(f'l{i}')
        if i<=4:l['sceneReading']=initial[i-1]
        l['sceneRoman']=' '.join(r for h,r,long in spell(l['sceneReading']))
        for name in ('basic','applied'):
            l[name]=[{'scene':row[1]} if row[0]=='#' else unpack(row,f'{i}-{name}-{j}',glossary,sound) for j,row in enumerate(l[name])]
        lessons.append(l)
    grammar=data('grammar')+data('grammar-extra')
    assert len(grammar)==len(lessons)==24
    for i,entries in enumerate(grammar):
        assert len(entries)==6
        for _,_,_,part,j,tokens in entries:
            assert tokens and all(t in lessons[i][part][j]['ja'] for t in tokens),(i+1,tokens)
    return dict(lessons=lessons,glossary=glossary,grammar=grammar,units=data('units')),sound

def package(model,sound,art):
    html=(SRC/'template.html').read_text(encoding='utf-8')
    web = sound is None
    home = 'href="../" title="返回日语小站" aria-label="返回日语小站首页"'
    download = '<a data-download href="./offline.html" download="新标日初级上册-全24课.html">下载离线版</a>'
    parts={'HOME':home if web else '','DOWNLOAD':download if web else '', 'CSS':(SRC/'style.css').read_text(encoding='utf-8'),'ART':dumps(art),
        'CREDITS':(SRC/'voice'/'credits.txt').read_text(encoding='utf-8'),
        'DATA':dumps(model),'AUDIO':dumps(sound),'APP':(SRC/'app.js').read_text(encoding='utf-8')}
    assert set(re.findall(r'{{([A-Z]+)}}',html))==set(parts)
    html=re.sub(r'{{([A-Z]+)}}',lambda x:parts[x[1]],html)
    return html.encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true",
                        help="Compare the generated files to the checked-in HTML without writing.")
    args = parser.parse_args()
    model, sounds = collect(data("words") | data("words-extra"))
    assert len(sounds) == 610
    units = range(1, 7)
    images = {key: [f"./art/{prefix}{n}.webp" for n in units]
              for key, prefix in (("covers", "unit"), ("thumbs", "thumb"))}
    for paths in images.values():
        for image in paths:
            if not (ROOT / image).is_file():
                raise SystemExit(f"Missing {image}. Run python src/art.py to regenerate images.")
    covers = [encoded(SRC / "covers" / f"unit{n}.webp") for n in units]
    outputs = {
        "index.html": package(model, None, images),
        "offline.html": package(model, sounds, covers),
    }
    for name, content in outputs.items():
        path = ROOT / name
        if args.check:
            if not path.is_file() or path.read_bytes() != content:
                raise SystemExit(f"{name} is out of date. Run python build.py.")
        else:
            path.write_bytes(content)
        print(f"{name} {len(content):,} bytes")
    print(f"{len(model['lessons'])} lessons, {len(sounds)} clips")


if __name__ == "__main__":
    main()
