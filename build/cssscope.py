import re

def split_selectors(sel):
    out=[];depth=0;cur='';q=None
    for ch in sel:
        if q:
            cur+=ch
            if ch==q: q=None
            continue
        if ch in '"\'':
            q=ch; cur+=ch; continue
        if ch in '([': depth+=1
        if ch in ')]': depth-=1
        if ch==',' and depth==0:
            out.append(cur); cur=''
        else:
            cur+=ch
    if cur.strip(): out.append(cur)
    return [s.strip() for s in out if s.strip()]

def transform_sel(s, root):
    s=s.strip()
    if s.startswith(':root[data-theme="dark"]') or s.startswith(":root[data-theme='dark']"):
        rest=s.split(']',1)[1].strip()
        base='html[data-theme="dark"] '+root
        return base+(' '+rest if rest else '')
    if s in (':root','html','body'):
        return root
    if s.startswith('body.') or s.startswith('body['):
        return root+s[4:]
    if s.startswith('html'):
        return None
    if s.startswith(':root'):
        return None
    return root+' '+s

def scope_css(css, root='.ian-root'):
    out=[]
    i=0; n=len(css)
    while i<n:
        # skip comments
        if css.startswith('/*', i):
            j=css.find('*/', i+2); j = n if j<0 else j+2
            out.append(css[i:j]); i=j; continue
        # find next { at depth 0
        j=css.find('{', i)
        if j<0:
            out.append(css[i:]); break
        head=css[i:j].strip()
        # find matching close brace
        depth=1; k=j+1; q=None
        while k<n and depth>0:
            ch=css[k]
            if q:
                if ch==q: q=None
            elif ch in '"\'': q=ch
            elif ch=='{': depth+=1
            elif ch=='}': depth-=1
            k+=1
        body=css[j+1:k-1]
        if head.startswith('@'):
            name=head.split()[0].lower()
            if name in ('@media','@supports','@layer','@container'):
                out.append(head+'{\n'+scope_css(body,root)+'\n}')
            else:
                out.append(head+'{'+body+'}')
        else:
            sels=split_selectors(head)
            new=[]
            for s in sels:
                t=transform_sel(s,root)
                if t: new.append(t)
            if new:
                out.append(', '.join(new)+'{'+body+'}')
        i=k
    return '\n'.join(out)

def fix_theme_vars(css, root='.ian-root'):
    """Emit :root var blocks as rules on the root element."""
    return scope_css(css, root)
