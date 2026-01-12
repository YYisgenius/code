import random
money = 1000

while money > 0:
    print(f'你现在有{money}元')
    while True:
        debt = int(input("请下注："))
        if 0<debt<=money:
            print(f"成功投注，您投注的金额为{debt}元")
            break
        elif debt>money:
            print(f'投注金额错误，您投注的金额大于您的余额')
            continue
    first_point = random.randrange(1,7)+random.randrange(1,7)
    print(f'你摇出了{first_point}点')
    if first_point == 7 or first_point == 11:
        print('you win')
        money += debt
    elif first_point == 2 or first_point == 3 or first_point == 12:
        print('you lose')
        money -= debt
    else:
        while True:
            twice_point = random.randrange(1,7)+random.randrange(1,7)
            print(f'你摇出了{twice_point}点')
            if twice_point == 7:
                print(f'you lose')
                money -= debt
                break
            elif twice_point == first_point:
                print("you win")
                money += debt
                break