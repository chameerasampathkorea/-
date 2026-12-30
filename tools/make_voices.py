"""Makes audio/<id>.mp3 for every line in js/lines.js with Gemini TTS. One request per character, then cut at the pauses.
The free tier allows few requests a day; characters already done are skipped, so just run it again later."""
import json,urllib.request,urllib.error,base64,sys,os,subprocess,concurrent.futures as cf
import numpy as np
from voice_cut import cut
key=[l.split('=',1)[1].strip().strip('"\'') for l in open('.env',encoding='utf-8-sig') if l.startswith('GEMINI_API_KEY')][0]
s=open('js/lines.js',encoding='utf-8').read();L=json.loads(s[s.index('{'):s.rindex('}')+1])
MODELS=sys.argv[1].split(',') if len(sys.argv)>1 else ['gemini-3.8-flash-tts']
CAST={'disawe':('Algenib','an old, proud Kandyan chieftain, deep gravelly voice, slow and commanding'),
'sirimal':('Puck','a young educated clerk, eager, slightly nervous, lively'),
'menika':('Kore','a fearless young village woman, firm, quick and warm'),
'guard':('Orus','a middle-aged loyal gatekeeper, loud and respectful'),
'subaris':('Fenrir','a sly traitor clerk, mocking, then frightened and begging'),
'grayson':('Alnilam','an arrogant British planter with a heavy English accent, shouting'),
'amma':('Gacrux','a kind elderly village grandmother, soft and slow'),
'narrator':('Sulafat','a warm, wise storyteller introducing an old legend, calm and clear'),
'nona':('Leda','a glamorous, sly middle-aged woman who runs a gambling house, teasing and theatrical'),
'villager':('Algieba','a friendly middle-aged village farmer chatting with a passer-by, warm and unhurried'),
'villagerf':('Sulafat','a cheerful village woman chatting with a passer-by, lively and warm'),
'villager2':('Charon','a wise old villager with a dry sense of humour, relaxed and a little hoarse'),
'villagerf2':('Laomedeia','a lively young village wife sharing local news, quick and playful'),
'bandit':('Enceladus','a feared bandit chief, hoarse, mocking and dangerous'),
'thug':('Algenib','a rough village thug, shouting')}
def post(model,body):
    r=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',json.dumps(body).encode(),{'x-goog-api-key':key,'Content-Type':'application/json'})
    return json.load(urllib.request.urlopen(r,timeout=170))
def do(job):
    who,ids=job
    voice,style=CAST[who];err=''
    text=f'Say in Sinhala, in the voice of {style}: '+L[ids[0]][1] if len(ids)==1 else f'Read these separate lines aloud in Sinhala, set in 1905 Ceylon, in the voice of {style}. Speak only the lines. Leave a clear three second silence between lines.\n\n'+'\n\n[long pause]\n\n'.join(L[k][1] for k in ids)
    for m in MODELS:
        try:
            d=post(m,{'contents':[{'parts':[{'text':text}]}],'generationConfig':{'responseModalities':['AUDIO'],'speechConfig':{'voiceConfig':{'prebuiltVoiceConfig':{'voiceName':voice}}}}})
            pcm=b''.join(base64.b64decode(p['inlineData']['data']) for p in d['candidates'][0]['content']['parts'] if 'inlineData' in p)
            a=np.frombuffer(pcm[:len(pcm)//2*2],'<i2');open(f'{RAW}/{who}_{ids[0]}.pcm','wb').write(a.tobytes())
            for k,x in zip(ids,cut(a,[L[k][1] for k in ids])):
                subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-i','-','-af','loudnorm=I=-17:TP=-2','-ar','24000','-b:a','32k',f'audio/{k}.mp3'],input=x.tobytes(),check=True)
            return f'{who} {ids[0]}+{len(ids)}: ok {m} {len(a)/24000:.1f}s'
        except urllib.error.HTTPError as e: 
            t=e.read().decode();err+=f' {m}:{e.code} '+(t[t.find("limit:"):][:60] if 'limit:' in t else t[:160].replace('\n',' '))
        except Exception as e: err+=f' {m}:{type(e).__name__} {e}'
    return f'{who} {ids[0]}+{len(ids)}: FAILED{err}'
RAW=os.environ.get('RAW','audio')
os.makedirs('audio',exist_ok=True)
who=sys.argv[2].split(',') if len(sys.argv)>2 else list(CAST)
jobs=[]  # long lists are read in parts of about eleven lines
for w in who:
    ids=[k for k in L if L[k][0]==w and not os.path.exists(f'audio/{k}.mp3')];n=max(1,round(len(ids)/11))
    jobs+=[(w,ids[len(ids)*i//n:len(ids)*(i+1)//n]) for i in range(n) if ids]
with cf.ThreadPoolExecutor(5) as ex:
    for r in ex.map(do,jobs): print(r,flush=True)
# lines still without a voice are left out of the villagers' talk until this runs again
open('js/novoice.js','w',encoding='utf-8',newline='\n').write('const NOVOICE=new Set('+json.dumps([k for k in L if not os.path.exists(f'audio/{k}.mp3')])+');\n')
