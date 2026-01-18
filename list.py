items8 = ['apple', 'waxberry', 'pitaya', 'peach', 'watermelon']
items8[2] = 'durian'
items8[-4] = 'strawberry'
print(items8[1:3]) #左闭右开，输出索引1和2位置的元素，即['strawberry', 'durian']

num1 = [1, 2, 3, 4]
nums2 = list(range(1, 5))#生成一个包含1到4的列表
print(nums2 == num1) #True

import random

counters = [0] * 6
# 模拟掷色子记录每种点数出现的次数
for _ in range(6000):
    face = random.randrange(1, 7)#face随机生成1-6的随机整数
    counters[face - 1] += 1 #conters列表中对应点数的计数加1,conters[0]对应1点，counters[1]对应2点，以此类推，conters[5]=conters[5]+1
# 输出每种点数出现的次数
for face in range(1, 7):
    print(f'{face}点出现了{counters[face - 1]}次')