def get_bet(money):
    while True:
        try:
            debt = int(input("请下注："))
        except ValueError:
            print("请输入整数金额")
            continue

        if 0 < debt <= money:
            print(f"成功投注，您投注的金额为{debt}元")
            return debt
        elif debt > money:
            print("投注金额错误：下注金额大于余额")
        else:
            print("投注金额错误：下注必须大于 0。0")
            1