import random
redballs = list(range(1,34))
blueballs = list(range(1,17))
selected_redballs = []
for _ in range(6):#添加6个红球到selected_redballs
    index = random.randrange(len(redballs))#红球的索引
    selected_redballs.append(redballs[index])#将红球添加到selected_redballs
    redballs.pop(index)#将已添加的红球从redballs中删除，避免重复
selected_redballs.sort()#对红球进行排序
selected_blueball = []
index2 = random.randrange(len(blueballs))#蓝球的索引
print("蓝球索引：",index2)
selected_blueball.append(blueballs[index2])#将蓝球添加到selected_blueball
print(f'\033[031m{selected_redballs}\033[0m')#打印红球，使用红色字体
print(f'\033[034m{selected_blueball}\033[0m')