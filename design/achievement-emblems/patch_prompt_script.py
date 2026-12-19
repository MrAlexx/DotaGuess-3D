p=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\build_prompt_bible.py'
with open(p,'r',encoding='utf-8') as f: lines=f.read().splitlines()
lines[88]=" json_items.append({'index':i,'achievementId':aid,'name':name,'description':a.get('description'),'category':a.get('category'),'rarity':rarity,'target':a.get('target'),'visualBrief':b})"
with open(p,'w',encoding='utf-8',newline='\n') as f:f.write('\n'.join(lines)+'\n')
print('patched')
