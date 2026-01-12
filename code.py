import curses
import random
import time

MIN_HEIGHT = 10
MIN_WIDTH = 20


def place_food(snake_set, height, width):
    while True:
        y = random.randrange(height)
        x = random.randrange(width)
        if (y, x) not in snake_set:
            return (y, x)


def reset_state(height, width):
    start_y = height // 2
    start_x = width // 2
    snake = [
        (start_y, start_x),
        (start_y, start_x - 1),
        (start_y, start_x - 2),
    ]
    snake_set = set(snake)
    direction = (0, 1)
    food = place_food(snake_set, height, width)
    score = 0
    speed = 0.12
    return snake, snake_set, direction, food, score, speed


def can_turn(current, new_dir):
    return (current[0] + new_dir[0], current[1] + new_dir[1]) != (0, 0)


def main(stdscr):
    try:
        curses.curs_set(0)
    except curses.error:
        pass
    stdscr.nodelay(True)
    stdscr.keypad(True)

    height = min(24, curses.LINES - 2)
    width = min(60, curses.COLS - 2)
    if height < MIN_HEIGHT or width < MIN_WIDTH:
        stdscr.addstr(
            0,
            0,
            f"Terminal too small. Need at least {MIN_WIDTH}x{MIN_HEIGHT}.",
        )
        stdscr.refresh()
        stdscr.getch()
        return

    win = curses.newwin(height + 2, width + 2, 0, 0)
    win.nodelay(True)
    win.keypad(True)

    snake, snake_set, direction, food, score, speed = reset_state(height, width)
    last_move = time.time()
    game_over = False

    while True:
        win.erase()
        win.border()

        score_text = f" Score: {score} "
        if len(score_text) + 2 < width:
            try:
                win.addstr(0, 2, score_text)
            except curses.error:
                pass

        if food is not None:
            fy, fx = food
            try:
                win.addch(fy + 1, fx + 1, "*")
            except curses.error:
                pass

        for i, (y, x) in enumerate(snake):
            ch = "O" if i == 0 else "o"
            try:
                win.addch(y + 1, x + 1, ch)
            except curses.error:
                pass

        if game_over:
            msg = " GAME OVER - R to restart, Q to quit "
            if len(msg) < width:
                try:
                    win.addstr(height // 2, (width - len(msg)) // 2 + 1, msg)
                except curses.error:
                    pass

        win.refresh()

        key = win.getch()
        if key in (ord("q"), ord("Q")):
            break
        if game_over:
            if key in (ord("r"), ord("R")):
                snake, snake_set, direction, food, score, speed = reset_state(
                    height, width
                )
                last_move = time.time()
                game_over = False
            continue

        if key in (curses.KEY_UP, ord("w"), ord("W")) and can_turn(direction, (-1, 0)):
            direction = (-1, 0)
        elif key in (curses.KEY_DOWN, ord("s"), ord("S")) and can_turn(
            direction, (1, 0)
        ):
            direction = (1, 0)
        elif key in (curses.KEY_LEFT, ord("a"), ord("A")) and can_turn(
            direction, (0, -1)
        ):
            direction = (0, -1)
        elif key in (curses.KEY_RIGHT, ord("d"), ord("D")) and can_turn(
            direction, (0, 1)
        ):
            direction = (0, 1)

        now = time.time()
        if now - last_move < speed:
            continue
        last_move = now

        new_head = (snake[0][0] + direction[0], snake[0][1] + direction[1])
        if (
            new_head[0] < 0
            or new_head[0] >= height
            or new_head[1] < 0
            or new_head[1] >= width
        ):
            game_over = True
            continue

        grow = new_head == food
        if not grow:
            tail = snake.pop()
            snake_set.remove(tail)

        if new_head in snake_set:
            game_over = True
            continue

        snake.insert(0, new_head)
        snake_set.add(new_head)

        if grow:
            score += 1
            food = place_food(snake_set, height, width)
            speed = max(0.04, 0.12 - score * 0.002)


if __name__ == "__main__":
    curses.wrapper(main)
