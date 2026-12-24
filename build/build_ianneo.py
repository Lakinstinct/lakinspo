import os, re, json, shutil, sys
sys.path.insert(0,'/workspace/build')
from en_strings import EN
from shell import shell, PAGE_CSS, SHELL_JS
from cssscope import scope_css

SRC='/workspace/ianneo/site'
OUT='/workspace/lakinspo/public/workspace'

segs=json.load(open('/workspace/ianneo/segments.json'))
ZH2EN={zh:en for (f,zh),en in zip(segs,EN)}

ATTR_ZH={
 '伊恩的头像':'Ian\u2019s avatar','跳到正文':'Skip to content','联系方式':'Contact',
 '关闭联系窗口':'Close the contact window','关闭付款窗口':'Close the payment window',
 '复制微信号 ianneoxyz':'Copy WeChat ID ianneoxyz','复制邮箱 hello.neoc@gmail.com':'Copy email hello.neoc@gmail.com',
 '伊恩的微信好友二维码':'Ian\u2019s WeChat QR code','微信收款码':'WeChat payment QR code',
 '切换到暗色模式':'Switch to dark mode','切换到浅色模式':'Switch to light mode',
 '复古电脑屏幕上写着 Welcome Indie Builders':'A vintage computer screen reading Welcome Indie Builders',
 '一只手举着手机，屏幕上是这一节的标题':'A hand holding a phone showing this section\u2019s title',
 '群友真实讨论截图与评价 1':'A screenshot of a real discussion in the group, 1',
 '群友真实讨论截图与评价 2':'A screenshot of a real discussion in the group, 2',
 '伊恩背影照':'Ian, seen from behind',
 '圈子的四种收获：产品和品味判断、人脉和氛围、互助往前推、一起追注意力':'The four things the circle gives you: product and taste judgment, people and atmosphere, help pushing forward, chasing attention together',
 'Indie Builders Notes 知识库预览':'A preview of the Indie Builders Notes knowledge base',
 'Indie Builders Logo':'Indie Builders logo',
 'ian（伊恩），产品设计师，用 AI 做小产品和内容':'Ian, product designer, building small products and content with AI',
 'ian（伊恩），产品设计师':'Ian, product designer',
 '小红书':'Xiaohongshu','伊恩日刊':'Ian Daily',
 '返回个站首页':'Back to the home site',
 '微信':'WeChat','邮箱':'Email','邮件交流':'Send an email',
 '跳到正文':'Skip to content',
}


ATTR_ZH.update({
 'Gmail：发送邮件':'Gmail: send an email',
 'Ian 的蓝紫色作品集封面':'Ian\u2019s blue-violet portfolio cover',
 '东南亚餐饮项目封面：用户点餐界面与商家 SaaS 管理界面':'Southeast Asia food project cover: the customer ordering app and the merchant SaaS dashboard',
 'PA Wallet 项目背景、挑战、设计策略与结果':'PA Wallet: background, challenge, design strategy and results',
 'PA Wallet 移动端钱包界面展示':'PA Wallet mobile wallet screens',
 '观猹 Insight 项目背景、挑战、设计策略与结果':'Guancha Insight: background, challenge, design strategy and results',
 '观猹 Insight Web 与移动端界面展示':'Guancha Insight web and mobile screens',
 'Invist AI 项目背景、挑战、设计策略与结果':'Invist AI: background, challenge, design strategy and results',
 'Invist AI 移动端投资分析界面展示':'Invist AI mobile investment analysis screens',
 'Vinoria 项目背景、挑战、设计策略与结果':'Vinoria: background, challenge, design strategy and results',
 'Vinoria 红酒电商移动端界面展示':'Vinoria wine e-commerce mobile screens',
 'Molypix AI 项目背景、挑战、设计策略与结果':'Molypix AI: background, challenge, design strategy and results',
 'Molypix AI Web 端内容创作界面展示':'Molypix AI web content creation screens',
 'CCTV IPC 项目背景、挑战、设计策略与结果':'CCTV IPC: background, challenge, design strategy and results',
 'CCTV IPC Web 与移动端监控界面展示':'CCTV IPC web and mobile monitoring screens',
 'Web3Club 项目背景、挑战、设计策略与结果':'Web3Club: background, challenge, design strategy and results',
 'Web3Club Web 端社交产品界面展示':'Web3Club web social product screens',
 'Developer Platform 项目背景、挑战、设计策略与结果':'Developer Platform: background, challenge, design strategy and results',
 'Developer Platform Web 端开发者工具界面展示':'Developer Platform web developer tool screens',
 '东南亚餐饮产品增长策略实践项目封面':'Southeast Asia food product growth project cover',
 '从用户与商家维度梳理餐饮业务和项目蓝图':'Mapping the food business and project blueprint from the user and merchant side',
 '东南亚餐饮点餐产品增长阶段的项目背景与设计流程':'Background and design process for the growth stage of a Southeast Asian food ordering product',
 '通过多种调研方案提升研究可信度与完整度':'Several research methods to make the study more credible and complete',
 '围绕可用性测试和竞品分析梳理问题与机会点':'Usability tests and competitor analysis to map problems and opportunities',
 '从产品模块、发现问题到优化策略的设计目标':'Design goals: from product modules and problems found to the improvement strategy',
 '细分餐饮行业并重新梳理店铺整体框架':'Segmenting the food business and reworking the overall store framework',
 '基于餐饮细分与信息框架产出正餐和快餐店铺模板':'Full-service and fast-food store templates built on the segments and information framework',
 '规范菜品卡片的信息层级与内容场景':'Standardising the dish card\u2019s information hierarchy and content states',
 '支持多种模板场景并满足商家定制需求':'Supporting several template scenarios and each merchant\u2019s own styling',
 '优化选择店铺页与定制菜品页的核心联动体验':'Improving the core link between store selection and dish customisation',
 '把三步结算流程合并为一个页面以提升下单效率':'Merging the three-step checkout into one page to speed up ordering',
 '优化取餐场景中的订单状态、取餐码与预计取餐时间展示':'Order status, pickup code and estimated pickup time in the pickup flow',
 '一期餐饮 C 端产品最终界面综合展示':'The final customer app screens from phase one',
 '通过脱敏数据反馈验证项目方案并规划后续迭代':'Anonymised data confirming the work and planning the next round',
 '精选作品':'Selected work',
 '打开 Design Engineer Notes 课程页':'Open the Design Engineer Notes course page',
})

CJK=re.compile(r'[\u4e00-\u9fff]')

def translate_text_nodes(t):
    def rep(m):
        inner=m.group(1)
        s=inner.strip()
        if s in ZH2EN:
            lead=inner[:len(inner)-len(inner.lstrip())]
            trail=inner[len(inner.rstrip()):]
            return '>'+lead+ZH2EN[s]+trail+'<'
        return m.group(0)
    return re.sub(r'>([^<>]+)<', rep, t)

def translate_attrs(t):
    def rep(m):
        name, val = m.group(1), m.group(2)
        if val in ATTR_ZH:
            return f'{name}="{ATTR_ZH[val]}"'
        return m.group(0)
    return re.sub(r'\b(alt|aria-label|title|placeholder|content)="([^"]*)"', rep, t)

CF_MAIL='hello.neoc@gmail.com'

def clean_doc(t):
    t=re.sub(r'<script[^>]*src="[^"]*theme\.js[^"]*"[^>]*>\s*</script>','',t)
    t=re.sub(r'<script[^>]*src="/cdn-cgi/[^"]*"[^>]*>\s*</script>','',t)
    t=re.sub(r'<script[^>]*>[\s\S]*?</script>','',t)
    t=re.sub(r'<link[^>]*>','',t)
    t=re.sub(r'<a class="skip-link"[^>]*>[\s\S]*?</a>','',t)
    t=re.sub(r'<header class="site-header">[\s\S]*?</header>','',t)
    t=re.sub(r'<div class="lang-switch"[\s\S]*?</div>','',t)
    t=re.sub(r'<button[^>]*class="theme-toggle"[^>]*>[\s\S]*?</button>','',t)
    # email protection
    t=re.sub(r'href="/cdn-cgi/l/email-protection[^"]*"', f'href="mailto:{CF_MAIL}"', t)
    t=re.sub(r'<a href="mailto:%s" class="__cf_email__"[^>]*>[\s\S]*?</a>'%re.escape(CF_MAIL), CF_MAIL, t)
    t=re.sub(r'<span class="__cf_email__"[^>]*>[\s\S]*?</span>', CF_MAIL, t)
    # absolute self links
    t=t.replace('https://ianneo.xyz/','/workspace/')
    t=t.replace('http://ianneo.xyz/','/workspace/')
    return t

JS_FIX=[
 ("'已复制'", "' copied'"),
 ("'请复制'+label+'：'+text", "'Copy the '+label+': '+text"),
 ("'微信号已复制'", "'WeChat ID copied'"),
 ("'请复制微信号：'+text", "'Copy the WeChat ID: '+text"),
 ("label + '已复制'", "label + ' copied'"),
 ("'请复制' + label + '：' + text", "'Copy the ' + label + ': ' + text"),
]

PAGES=[
 dict(src='index.html', out='index.html', cur='/workspace/', title='Workspace \u2014 Lakinspo',
      desc='A working replica of ianneo.xyz: a product designer\u2019s workspace, in his own words.',
      css='site-ian.css', js=['site-ian.js'], home=True, kicker='Replica of ianneo.xyz'),
 dict(src='ib/index.html', out='ib/index.html', cur='/workspace/', title='Indie Builders \u2014 Lakinspo',
      desc='Indie Builders: a circle of people interested in AI who want to build with it.',
      css='ib/styles-ian.css', js=['ib/app-ian.js','ib/highlight-ian.js'], kicker='Replica of ianneo.xyz / ib'),
 dict(src='portfolio/index.html', out='portfolio/index.html', cur='/workspace/', title='Portfolio \u2014 Lakinspo',
      desc='Selected product design projects: interfaces, flows and the thinking behind them.',
      css='portfolio/styles-ian.css', js=['portfolio/app-ian.js','portfolio/highlight-ian.js'], kicker='Replica of ianneo.xyz / portfolio'),
 dict(src='ux-case/index.html', out='ux-case/index.html', cur='/workspace/', title='Southeast Asia food product \u2014 Lakinspo',
      desc='A customer app revamp for a Southeast Asian food product: research, design and results.',
      css='ux-case/styles-ian.css', js=['ux-case/app-ian.js','ux-case/highlight-ian.js'], kicker='Replica of ianneo.xyz / portfolio'),
 dict(src='showcase/index.html', out='showcase/index.html', cur='/workspace/', title='Showcase \u2014 Lakinspo',
      desc='Interactive product interface studies, opened full size in the page.',
      css='showcase/styles-ian.css', js=['showcase/data/works-ian.js','showcase/app-ian.js'], kicker='Replica of ianneo.xyz / showcase'),
]

if os.path.isdir(OUT): shutil.rmtree(OUT)
shutil.copytree(SRC, OUT)

# ---- CSS ----
for p in PAGES:
    csspath=os.path.join(OUT,p['css'])
    src=os.path.join(SRC, p['css'].replace('-ian',''))
    out=scope_css(open(src,encoding='utf-8').read())
    open(csspath,'w',encoding='utf-8').write('/* Ported from ianneo.xyz, scoped to .ian-root */\n'+out)

# ---- JS ----
for p in PAGES:
    for js in p['js']:
        srcp=os.path.join(SRC, js.replace('-ian',''))
        t=open(srcp,encoding='utf-8').read()
        for a,b in JS_FIX: t=t.replace(a,b)
        if js=='showcase/app-ian.js':
            t=t.replace('let currentLang = "zh";','let currentLang = "en";')
            t=t.replace('currentLang = urlLang;','/* English only */;')
            t=t.replace('currentLang = savedLang;','/* English only */;')
            t=t.replace('if (savedTheme === "dark" || savedTheme === "light") currentTheme = savedTheme;',
                        'currentTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";')
            t=t.replace('applyTheme(currentTheme, false);','document.documentElement.lang = "en";')
        open(os.path.join(OUT,js),'w',encoding='utf-8').write(t)

# ---- HTML ----
for p in PAGES:
    raw=open(os.path.join(SRC,p['src']),encoding='utf-8').read()
    raw=clean_doc(raw)
    m=re.search(r'<body([^>]*)>([\s\S]*)</body>', raw)
    body=m.group(2)
    body=translate_text_nodes(body)
    body=translate_attrs(body)
    root_cls='ian-root' + (' home' if p.get('home') else '')
    inner = f'<div class="{root_cls}" id="top">' + ('<div class="home">' if p.get('home') else '') + body + ('</div>' if p.get('home') else '') + '</div>'
    head_extra='<link rel="stylesheet" href="%s">'%('/workspace/'+p['css'])
    for js in p['js']:
        head_extra+='\n<script src="%s" defer></script>'%('/workspace/'+js)
    head=('''<header class="lk-head"><div><p class="lk-kicker"><a href="https://ianneo.xyz/" target="_blank" rel="noopener noreferrer">%s</a> \u00b7 design and content by Ian</p><h1>%s</h1></div><div class="page-header-actions"></div></header>\n<div class="lk-body">'''%(p['kicker'],p['title'].split(' \u2014 ')[0]))
    content=head+inner+'</div>'
    html=shell(p['title'],p['desc'],p['cur'],content,head_extra)
    open(os.path.join(OUT,p['out']),'w',encoding='utf-8').write(html)

open('/workspace/lakinspo/public/assets/lk-pages.css','w',encoding='utf-8').write(PAGE_CSS)
open('/workspace/lakinspo/public/assets/lk-shell.js','w',encoding='utf-8').write(SHELL_JS)

# report remaining CJK
left=[]
for p in PAGES:
    t=open(os.path.join(OUT,p['out']),encoding='utf-8').read()
    for m in re.finditer(r'>([^<>]*[\u4e00-\u9fff][^<>]*)<',t):
        left.append((p['out'],'text',m.group(1).strip()[:60]))
    for m in re.finditer(r'\b(alt|aria-label|title|placeholder|content)="([^"]*[\u4e00-\u9fff][^"]*)"',t):
        left.append((p['out'],m.group(1),m.group(2)[:60]))
print('remaining CJK:',len(left))
for x in left[:40]: print(x)
