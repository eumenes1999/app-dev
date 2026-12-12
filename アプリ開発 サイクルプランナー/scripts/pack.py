import sys
app = open("app.html", encoding="utf-8").read()
data = open("data.json", encoding="utf-8").read().replace("</", "<\\/")
frag = app.replace("/*DATA*/", data, 1)
open("artifact.html", "w", encoding="utf-8").write(frag)
local = ('<!doctype html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n'
         '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n</head>\n<body>\n'
         + frag + '\n</body>\n</html>\n')
open("index.html", "w", encoding="utf-8").write(local)
print("artifact", len(frag)//1024, "KB; local", len(local)//1024, "KB")
