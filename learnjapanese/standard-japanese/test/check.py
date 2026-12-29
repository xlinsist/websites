"""Exercise the exported HTML with all network traffic disabled."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
FILE=Path(__file__).resolve().parents[1]/'offline.html'
OUT=Path(__file__).resolve().parent/'screenshots'
OUT.mkdir(exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1360,'height':940},offline=True,locale='zh-CN',reduced_motion='reduce')
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.on('console',lambda e:print('console',e.text[:240]))
    def offline(route):
        if route.request.url=='https://offline.invalid/':
            route.fulfill(path=FILE,content_type='text/html; charset=utf-8')
        else:
            errors.append(route.request.url)
            route.abort()
    pg.route('**/*',offline)
    pg.set_default_navigation_timeout(150000)
    pg.goto('https://offline.invalid/')
    pg.set_default_timeout(35000)
    def shot(name):
        pg.mouse.move(0,0)
        pg.evaluate("Promise.all(Array.from(document.images,x=>x.decode()))")
        pg.screenshot(path=OUT/(name+'.png'))
    click=pg.click
    js=pg.evaluate
    n=pg.locator('.entry').count()
    assert n==12, n
    shot('desktop')
    click('.beat[data-m="4"]')
    assert '拗音' in pg.inner_text('#tooltip')
    shot('beat')
    click('.entry .token[data-g="2"]')
    assert '提示话题' in pg.inner_text('#tooltip')
    click('.star')
    assert pg.inner_text('#count')=='1'
    pg.reload()
    assert pg.inner_text('#count')=='1'
    click('#saved')
    click('[data-go]')
    assert js('!!document.querySelector(".found")')
    click('#saved')
    click('[data-remove]')
    assert '还没有收藏' in pg.inner_text('#results')
    click('[data-close]')
    click('#search')
    pg.fill('#query','ねこ')
    assert pg.locator('[data-go]').count()==1
    click('[data-go]')
    assert js('lesson===3 && page==="basic"')
    pg.keyboard.press('/')
    pg.fill('#query','chuugokujin')
    assert pg.locator('[data-go]').count()>=1
    click('[data-go]')
    click('#help')
    assert pg.is_visible('.explain')
    click('#showCredits')
    assert 'VOICEVOX' in pg.inner_text('#modalBody')
    pg.keyboard.press('Escape')
    click('label:has(#cn)')
    assert not pg.is_visible('.zh')
    click('label:has(#cn)')
    click('label:has(#kana)')
    assert not pg.is_visible('.kana')
    click('label:has(#romaji)')
    assert not pg.is_visible('.sounds')
    click('label:has(#kana)')
    click('label:has(#romaji)')
    click('label:has(#tone)')
    assert not pg.is_visible('.tone')
    click('label:has(#tone)')
    pg.select_option('#rate','.75')
    click('.audio')
    pg.wait_for_function('document.querySelector(".beatNow")')
    print('Playback',js('[audio.currentTime,audio.playbackRate,audio.duration]'))
    shot('play')
    click('.hot .audio')
    assert js('audio.paused')
    click('.audio')
    pg.wait_for_function('audio.currentTime>.4')
    click('#playAll')
    assert '暂停播放' in pg.inner_text('#playAll')
    pg.wait_for_function('audio.currentTime>.2')
    click('#playAll')
    assert js('paused && audio.paused')
    pg.select_option('#rate','1.25')
    click('#playAll')
    pg.wait_for_function('document.querySelectorAll(".entry")[1].classList.contains("hot")',timeout=7500)
    click('button[data-page="applied"]')
    assert js('!active && audio.paused')
    shot('applied')
    click('button[data-page="grammar"]')
    shot('gram')
    pg.select_option('#rate','1')
    js("change(3,'grammar');window.scrollTo(0,0)")
    assert '第二单元' in pg.inner_text('#next')
    click('#next')
    assert js("lesson===4&&page==='basic'&&scrollY===0")
    click('.lesson[data-n="5"]')
    click('[data-page="applied"]')
    click('.switchLink')
    assert pg.locator('.unitItem').count()==6
    click('[data-choose="2"]')
    assert js("lesson===8&&page==='basic'")
    shot('hakone')
    click('#unitPicker')
    shot('unit-menu')
    click('[data-choose="1"]')
    assert js("lesson===5&&page==='applied'")
    assert js("JSON.parse(localStorage.getItem('jp-notebook.1')).places[1].lesson===5")
    click('#search')
    assert '610' in pg.inner_text('#results .summary')
    assert pg.locator('[data-go]').count()==24
    pg.eval_on_selector('#modalBody','el=>el.scrollTop=el.scrollHeight')
    pg.wait_for_function("document.querySelectorAll('[data-go]').length>24")
    pg.fill('#query','歌舞伎')
    hits=pg.locator('[data-go]').count()
    assert hits>=3
    pg.select_option('#scope','1')
    assert pg.locator('[data-go]').count()==0
    pg.select_option('#scope','5')
    assert pg.locator('[data-go]').count()==hits
    click('[data-go]')
    assert js("lesson===20&&page==='applied'")
    js("change(23,'applied');window.scrollTo(0,0)")
    shot('farewell')
    click('.star')
    js("change(14,'grammar');window.scrollTo(0,0)")
    shot('night')
    click('#saved')
    click('[data-go]')
    assert js("lesson===23&&page==='applied'")
    click('.entry:last-child .audio')
    pg.wait_for_function("document.querySelector('.beatNow')")
    click('[data-page="grammar"]')
    click('#next')
    assert js("lesson===0&&page==='basic'&&scrollY===0")
    print('Switching, cross-unit search, bookmarks and last-lesson playback passed')
    print('Testing embedded audio...')
    decoded=js("""async () => {
      let ctx = new AudioContext(), total=0, diff=0;
      for (let [id,src] of Object.entries(sounds)){
        let raw=Uint8Array.from(atob(src),c=>c.charCodeAt(0));
        let buf=await ctx.decodeAudioData(raw.buffer);
        let last = index[id].beats.at(-1)[4]*.001;
        if(buf.duration<.3||buf.duration>20||!buf.getChannelData(0).some(n=>n>.03))throw Error(id);
        diff=Math.max(diff,Math.abs(buf.duration-last-.106667));
        total+=buf.duration;
      }
      await ctx.close();return [Object.keys(sounds).length,total,diff];
    }""")
    print('Count, duration, max delta vs final beat',decoded)
    assert decoded[0]==610 and decoded[-1]<.025
    pg.select_option('#rate','1.25')
    issues=[]
    for width in (1440,1280,1110,1070,960,834,768,650,500,414,390,375,360,320):
        pg.set_viewport_size({'width':width,'height':844})
        problems=js("""() => {
          const bugs=[];
          for(let n=0;n<24;n++) for(const pt of types){
            lesson=n;page=pt;render();
            if($$('.lesson').length!==4 || !$('.lesson[aria-current]'))throw Error('lesson navigation');
            if(pt==='grammar'&&$$('.gram .entry').length!==6)throw Error('grammar');
            if(+$('.hero').dataset.unit!==Math.floor(n/4))throw Error('unit');
            if(document.documentElement.scrollWidth>innerWidth+1)bugs.push([n,pt,'page',document.documentElement.scrollWidth]);
            for(const el of $$('.sounds,.ja,.readerhead,.tools,.actions,.playgroup,.original,.ginfo,.lesson,.entry,.shape,.sectionName,#finish,h1')){
              if(el.scrollWidth-el.clientWidth>2)bugs.push([n,pt,el.className,el.innerText.slice(0,12),el.scrollWidth-el.clientWidth])
            }
            if(innerWidth===1280)for(const x of $$('.beat,.token')){
              if(!tipData(x).length)throw Error(x.outerHTML);
            }
          }
          return bugs;
        }""")
        if problems:issues.append((width,problems[:10]))
        print(width,'px',len(problems),'problems')
    if issues:print("Layout issues",issues[:2])
    print('browser errors',errors)
    pg.set_viewport_size({'width':320,'height':568})
    js("""change(15,'applied');playLine($('[data-id="16-applied-4"]'),true);""")
    pg.wait_for_function("audio.currentTime>.25")
    js("audio.currentTime=index['16-applied-4'].beats.at(-3)[3]/1000")
    pg.wait_for_function("""()=>{const b=$('.beatNow');return b&&+b.dataset.m>=60&&b.getBoundingClientRect().bottom<innerHeight}""")
    js('stop()')
    print('Long line scrolling passed')
    pg.set_viewport_size({'width':390,'height':844})
    js('change(0,"basic");window.scrollTo(0,0)')
    shot('mobile')
    click('.entry [data-m="3"]')
    shot('mcard')
    js('change(3,"applied",true)')
    shot('mdialog')
    js('change(1,"grammar",true)')
    shot('mgram')
    js("change(16,'basic');window.scrollTo(0,0)")
    pg.select_option('#rate','1')
    shot('snow-mobile')
    click('#unitPicker')
    shot('unit-menu-mobile')
    click('[data-choose="5"]')
    js("change(22,'basic');window.scrollTo(0,0)")
    shot('farewell-mobile')
    b.close()
    assert not errors
    assert not issues,issues[:2]
