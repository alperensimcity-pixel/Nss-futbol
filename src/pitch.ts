export const width = 288
export const height = 432
export const ballStart = { x: 144, y: 286 }
export const goal = { left: 96, right: 192, line: 51 }
export const keeperY = 74
export type Point = { x: number; y: number }

export function keeperAt(seconds: number) {
  return 144 + Math.sin(seconds * 3.5) * 30
}

function player(ctx: CanvasRenderingContext2D, x: number, y: number, shirt: string) {
  x = Math.round(x)
  y = Math.round(y)
  ctx.fillStyle = '#183822'
  ctx.fillRect(x - 8, y + 5, 16, 5)
  ctx.fillStyle = '#14251d'
  ctx.fillRect(x - 6, y - 2, 12, 10)
  ctx.fillRect(x - 5, y + 8, 3, 4)
  ctx.fillRect(x + 2, y + 8, 3, 4)
  ctx.fillStyle = shirt
  ctx.fillRect(x - 7, y - 3, 14, 7)
  ctx.fillStyle = '#f2b585'
  ctx.fillRect(x - 4, y - 8, 8, 7)
  ctx.fillStyle = '#32251c'
  ctx.fillRect(x - 4, y - 9, 8, 3)
}

export function drawPitch(ctx: CanvasRenderingContext2D, ball: Point | null, keeper: number, aim: Point | null) {
  ctx.fillStyle = '#1d4228'
  ctx.fillRect(0, 0, width, height)
  for (let row = 0; row < 9; row++) {
    ctx.fillStyle = row % 2 ? '#347b45' : '#3c8950'
    ctx.fillRect(15, 51 + row * 42, 258, 42)
  }

  ctx.strokeStyle = '#a7cc91'
  ctx.lineWidth = 2
  ctx.strokeRect(15, 51, 258, 376)
  ctx.strokeRect(57, 51, 174, 102)
  ctx.strokeRect(96, 51, 96, 36)
  ctx.beginPath()
  ctx.arc(144, 119, 46, Math.asin(34 / 46), Math.PI - Math.asin(34 / 46))
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(144, 427, 44, Math.PI, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = '#a7cc91'
  ctx.fillRect(142, 117, 4, 4)

  ctx.fillStyle = '#173625'
  ctx.fillRect(goal.left, 28, goal.right - goal.left, 23)
  ctx.fillStyle = '#4e745b'
  for (let x = goal.left + 4; x < goal.right; x += 7) ctx.fillRect(x, 29, 1, 21)
  for (let y = 33; y < goal.line; y += 5) ctx.fillRect(goal.left, y, 96, 1)
  ctx.strokeStyle = '#edf6cf'
  ctx.lineWidth = 3
  ctx.strokeRect(goal.left, 27, 96, 24)

  player(ctx, 61, 208, '#ee816a')
  player(ctx, 226, 197, '#ee816a')
  player(ctx, 226, 344, '#bdec79')
  player(ctx, 144, 308, '#bdec79')
  player(ctx, keeper, keeperY, '#ffcd63')

  if (aim) {
    ctx.strokeStyle = '#fff4af'
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.moveTo(ballStart.x, ballStart.y)
    ctx.lineTo(aim.x, aim.y)
    ctx.stroke()
    ctx.setLineDash([])
  }

  if (ball) {
    ctx.fillStyle = '#20432d'
    ctx.fillRect(ball.x - 5, ball.y + 4, 10, 3)
    ctx.fillStyle = '#fff8dd'
    ctx.fillRect(ball.x - 4, ball.y - 4, 8, 8)
    ctx.fillRect(ball.x - 2, ball.y - 6, 4, 12)
    ctx.fillStyle = '#28372b'
    ctx.fillRect(ball.x - 1, ball.y - 2, 3, 3)
  }
}
