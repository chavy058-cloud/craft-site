body=open('src/body.html',encoding='utf-8').read()
fonts='<link rel="preload" href="fonts/booster-400.woff" as="font" type="font/woff" crossorigin><link rel="preload" href="fonts/booster-900.woff" as="font" type="font/woff" crossorigin>'
head=f'''<title>CRAFT – סטודיו למיתוג, עיצוב ויצירת אומנות חזותית</title>
<meta name="description" content="CRAFT – סטודיו למיתוג, עיצוב ויצירת אומנות חזותית: פרסום, מיתוג, עימוד, יצירה בתנועה, יצירת תמונות ב-AI ודפוס ונייר.">
{fonts}
<link rel="stylesheet" href="css/style.css">'''
tail='\n<script src="js/data.js"></script>\n<script src="js/main.js"></script>\n'
open('index.html','w',encoding='utf-8').write(f'''<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0d0d0f">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-HN9JSLZ6BB"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-HN9JSLZ6BB');</script>
{head}
</head>
<body>
{body}{tail}</body>
</html>
''')
open('preview.html','w',encoding='utf-8').write(f'''<meta name="claude:viewport-fit-sides" content="cover">
{head}
<script>document.documentElement.lang="he";document.documentElement.dir="rtl";</script>
{body}{tail}''')
