"""Smoke test the production website with loopback HTTP only."""
import base64
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import re
import shutil
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def block(text, name):
    return json.loads(re.search(f'<script id="{name}" type="application/json">([^<]+)</script>', text)[1])


def verify_assets(folder):
    index = (folder / 'index.html').read_text(encoding='utf-8')
    offline = (folder / 'offline.html').read_text(encoding='utf-8')
    assert block(index, 'model') == block(offline, 'model')
    assert block(index, 'clips') is None
    sounds = block(offline, 'clips')
    assert len(sounds) == 610
    for key, content in sounds.items():
        assert (folder / 'audio' / (key + '.mp3')).read_bytes() == base64.b64decode(content)
    for images in block(index, 'art').values():
        assert len(images) == 6
        assert all((folder / path).read_bytes()[8:12] == b'WEBP' for path in images)
    print('Offline copy, model, 610 MP3s and 12 images verified')


def exercise(page, url):
    errors, requests = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
    page.on('request', lambda req: requests.append(req.url))
    js, click = page.evaluate, page.click
    page.set_default_timeout(15000)
    page.goto(url)
    click('a.textbook')
    page.wait_for_load_state('load')
    base = url + 'standard-japanese/'
    assert page.url == base
    assert js('online && all.length===610 && units.length===6 && lessons.length===24')
    paths = [s[len(base):] for s in requests if s.startswith(base)]
    assert sorted(paths) == ['', 'art/unit1.webp'], paths
    print('Cold load requests', paths)
    click('#unitPicker')
    page.wait_for_function('Array.from(document.images).every(i=>i.naturalWidth>0)')
    assert len([s for s in requests if '/art/thumb' in s]) == 6
    click('[data-choose="5"]')
    click('[data-n="23"]')
    click('[data-page="applied"]')
    assert not any('/audio/' in s for s in requests)
    click('.star')
    click('.entry:last-child .audio')
    page.wait_for_function('audio.currentTime>.1 && !!document.querySelector(".beatNow")')
    assert set(s for s in requests if '/audio/' in s) == {base+'audio/24-applied-11.mp3'}
    click('[data-page="grammar"]')
    assert js('audio.paused && !active')
    click('.brand')
    assert page.url==url
    click('a.textbook')
    assert js("lesson===23 && page==='grammar' && saved.size===1")
    print('Direct last sentence, previous position and bookmark OK')
    click('#unitPicker')
    click('[data-choose="0"]')
    page.select_option('#rate', '1.25')
    click('#playAll')
    page.wait_for_function('audio.currentTime>.1 && !!document.querySelector(".beatNow")')
    click('#playAll')
    assert js('paused && audio.paused')
    click('#playAll')
    page.wait_for_function('active?.dataset.id==="1-basic-1" && audio.currentTime>.1')
    assert js('audio.playbackRate===1.25 && audio.src.startsWith("blob:")')
    click('[data-page="applied"]')
    assert js('!active && audio.paused && !prepared && !objectURL')
    print('Continuous play, buffer, speed, pause, resume and cancellation OK')
    click('#search')
    assert '610' in page.inner_text('.summary')
    assert page.locator('[data-go]').count()==24
    page.eval_on_selector('#modalBody','el=>el.scrollTop=el.scrollHeight')
    page.wait_for_function('document.querySelectorAll("[data-go]").length>=48')
    js('while(!$(".moreResults").hidden)$(".moreResults").click()')
    assert page.locator('[data-go]').count()==610
    page.fill('#query','歌舞伎')
    page.select_option('#scope','1')
    assert not page.locator('[data-go]').count()
    page.select_option('#scope','5')
    click('[data-go]')
    assert js('lesson===20 && page==="applied"')
    page.wait_for_function('!document.querySelector("#modalBody").childElementCount')
    print('Search batches, filters, results, navigation and cleanup OK')
    click('#help')
    with page.expect_download() as event:
        click('#dialog [data-download]')
    download=event.value
    assert download.suggested_filename == "新标日初级上册-全24课.html"
    assert download.path().read_bytes() == (ROOT / 'offline.html').read_bytes()
    page.keyboard.press('Escape')
    print('Self-contained offline download OK')
    assert not errors, errors
    for width in (390, 1366, 320):
        page.set_viewport_size({'width':width,'height':844})
        assert js("""() => {
          for(let i=0;i<24;i++){
            lesson=i;page=types[i%3];render();
            if(document.body.scrollWidth>innerWidth+1 || !$('.entry') ||
               +$('.lesson[aria-current]').dataset.n!==i) return false;
          }
          return true;
        }""")
    print('All 24 lessons on phone and desktop OK')
    assert not errors,errors


if __name__ == '__main__':
    folder = ROOT
    verify_assets(folder)
    handler = partial(Static, directory=str(folder.parent.parent))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as p:
        Thread(target=server.serve_forever, daemon=True).start()
        b = p.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
        try:
            pg = b.new_page(viewport={'width':390,'height':844}, locale='zh-CN', reduced_motion='reduce')
            exercise(pg, f'http://127.0.0.1:{server.server_port}/learnjapanese/')
        finally:
            b.close()
            server.shutdown()
