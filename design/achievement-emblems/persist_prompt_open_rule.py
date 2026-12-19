p=r'D:\DotaGuess-Workspace\Dota 3.0\design\achievement-emblems\achievement-emblem-art-bible.md'
rule="""

# КРИТИЧНЕ ПРАВИЛО ПЕРЕД КОЖНОЮ РОБОТОЮ В KRITA

Перед будь-яким малюванням, редагуванням, відкриттям робочого полотна для продовження або запуском скриптів, що змінюють емблему, ОБОВ’ЯЗКОВО спочатку відкрити й прочитати файл:

D:\\DotaGuess-Workspace\\Dota 3.0\\design\\achievement-emblems\\achievement-emblem-prompts-v1.md

Знайти в ньому точний розділ потрібного досягнення, прочитати індивідуальний промпт, загальний стандарт якості та виробничий процес. Лише після цього переходити до Krita. Не покладатися на пам’ять, попередні ескізи чи короткий опис із бази замість цього файлу. Якщо файл недоступний — зупинити роботу в Krita й повідомити користувача, не імпровізувати.
"""
with open(p,'r',encoding='utf-8') as f:s=f.read()
if 'КРИТИЧНЕ ПРАВИЛО ПЕРЕД КОЖНОЮ РОБОТОЮ В KRITA' not in s:
 with open(p,'a',encoding='utf-8',newline='\n') as f:f.write(rule)
print('RULE_PERSISTED',p)
