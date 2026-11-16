// オフィス画面の描画。assets/office.jpg を背景に、状態ランプと頭の動きを重ねる。座標は元画像のピクセル。
const Scene = (() => {
  const LAMP_COLOR = { working: '#45d04f', idle: '#f2b632', error: '#ef3f3f', unknown: '#a4acbb' };

  // status.json の staff の並び順に割り当てる
  const SEATS = [
    { head: [328, 400], lamp: [262, 462], bubble: [328, 350], button: [340, 340] },
    { head: [842, 328], lamp: [932, 352], bubble: [800, 284], button: [845, 290] },
    { head: [1108, 328], lamp: [1212, 352], bubble: [1150, 284], button: [1112, 290] },
    { head: [703, 610], lamp: [764, 640], bubble: [640, 540], button: [700, 570] },
    { head: [908, 632], lamp: [966, 640], bubble: [908, 568], button: [908, 590] },
    { head: [1125, 610], lamp: [1190, 640], bubble: [1180, 540], button: [1130, 570] },
  ];
  const BOSS_BUBBLE = [1586, 470];
  const VISITOR_ALERT = [505, 362];

  const background = new Image();
  background.src = 'assets/office.jpg';

  // 頭のまわりだけ背景をずらして描き、うなずいて見せる
  function drawHead(ctx, [x, y], dx, dy) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 66, 74, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(background, dx, dy);
    ctx.restore();
  }

  function drawLamp(ctx, [x, y], status, frame) {
    const lit = status !== 'error' || frame % 2 === 0;
    ctx.fillStyle = '#3b3f63';
    ctx.fillRect(x - 2, y + 16, 4, 20);
    if (lit && (status === 'working' || status === 'error')) {
      ctx.fillStyle = status === 'working' ? 'rgba(69, 208, 79, 0.28)' : 'rgba(239, 63, 63, 0.35)';
      ctx.beginPath();
      ctx.arc(x, y, 30, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#3b3f63';
    ctx.fillRect(x - 12, y - 16, 24, 32);
    ctx.fillStyle = lit ? LAMP_COLOR[status] : '#7c2020';
    ctx.fillRect(x - 10, y - 14, 20, 28);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillRect(x - 7, y - 11, 5, 5);
  }

  function drawAlert(ctx, [x, y], frame) {
    const bob = frame % 2 ? 3 : 0;
    ctx.fillStyle = '#3b3f63';
    ctx.beginPath();
    ctx.arc(x, y + bob, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7c92e';
    ctx.beginPath();
    ctx.arc(x, y + bob, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d6403a';
    ctx.fillRect(x - 4, y - 15 + bob, 8, 19);
    ctx.fillRect(x - 4, y + 8 + bob, 8, 8);
  }

  function draw(canvas, staff, frame) {
    if (!background.complete || !background.naturalWidth) return;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(background, 0, 0);

    SEATS.forEach((seat, i) => {
      const member = staff[i];
      if (!member) return;
      if (member.status === 'working') {
        drawHead(ctx, seat.head, 0, (frame + i) % 2 ? -3 : 0);
      } else if (member.status === 'error') {
        drawHead(ctx, seat.head, frame % 2 ? 3 : -3, 0);
        drawAlert(ctx, [seat.head[0] - 92, seat.head[1] - 25], frame);
      }
      drawLamp(ctx, seat.lamp, member.status, frame);
    });

    if (staff.some((member) => member.status === 'error')) drawAlert(ctx, VISITOR_ALERT, frame);
  }

  return { SEATS, BOSS_BUBBLE, HEIGHT: 1056, WIDTH: 1876, draw };
})();
