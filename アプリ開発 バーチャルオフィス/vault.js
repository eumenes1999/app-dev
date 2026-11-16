// Vaultテーマの動き。Vault Boyは1人で席を回り、ロボットが秘書を務める。座標は assets/vault/room.jpg のピクセル。
const Vault = (() => {
  const WIDTH = 1654;
  const HEIGHT = 926;
  const SPRITES = 'assets/vault/sprites';

  // status.json の staff の並び順に割り当てる。stand はVault Boyの足元(visit は選ばれたときだけ行く場所)、screen は端末の画面(左, 上, 幅, 高さ)
  const SEATS = [
    { lamp: [150, 480], stand: null, visit: [545, 462], screen: null, button: [230, 330], pose: 'thumbs' },
    { lamp: [640, 340], stand: [590, 470], screen: [680, 233, 30, 38], button: [690, 205], pose: 'think' },
    { lamp: [1000, 410], stand: [810, 520], screen: [970, 325, 30, 38], button: [985, 285], pose: 'coffee' },
    { lamp: [495, 720], stand: [770, 640], screen: [565, 583, 36, 44], button: [590, 530], pose: 'think' },
    { lamp: [740, 800], stand: [1040, 790], screen: [798, 698, 36, 44], button: [810, 640], pose: 'coffee' },
    { lamp: [1282, 490], stand: [1060, 640], screen: null, button: [1190, 380], pose: 'thumbs' },
  ];
  const SECRETARY_BUBBLE = [300, 215];
  const BOY_HEIGHT = 192;
  const MOVE_MS = 1000;
  const SCREEN_TEXT = { working: 'ACTIVE', error: 'ERROR', idle: 'PLEASE<br>STAND<br>BY', unknown: 'NO<br>SIGNAL' };

  const pct = (value, total) => `${(value / total) * 100}%`;
  let root;
  let boy;
  let dog;
  let lamps;
  let screens;
  let boySpot = SEATS[1].stand;
  let cycle = 0;
  let walkTimer;
  let walking = false;
  let arrivalPose = '';
  let shownPose = '';

  function place(element, [left, top, width, height]) {
    element.style.left = pct(left, WIDTH);
    element.style.top = pct(top, HEIGHT);
    if (width) element.style.width = pct(width, WIDTH);
    if (height) element.style.height = pct(height, HEIGHT);
  }

  function makeSprite(id, alt) {
    const image = document.createElement('img');
    image.className = 'vault-sprite';
    image.id = id;
    image.alt = alt;
    root.append(image);
    return image;
  }

  function init(container) {
    root = container;
    root.replaceChildren();

    screens = SEATS.map((seat) => {
      if (!seat.screen) return null;
      const panel = document.createElement('span');
      panel.className = 'vault-screen';
      place(panel, seat.screen);
      root.append(panel);
      return panel;
    });

    const tv = document.createElement('span');
    tv.className = 'vault-screen tv';
    tv.textContent = 'PLEASE STAND BY';
    place(tv, [1036, 268, 52, 22]);
    root.append(tv);

    lamps = SEATS.map((seat) => {
      const lamp = document.createElement('span');
      lamp.className = 'lamp vault-lamp';
      place(lamp, seat.lamp);
      root.append(lamp);
      return lamp;
    });

    const flame = document.createElement('span');
    flame.className = 'vault-flame';
    place(flame, [283, 462]);
    root.append(flame);

    dog = makeSprite('vaultDog', 'ドッグミート');
    boy = makeSprite('vaultBoy', 'Vault Boy');
    place(boy, boySpot);
    clearTimeout(walkTimer);
    walking = false;
    shownPose = '';
  }

  function chooseSeat(staff, selectedId) {
    const seated = staff.slice(0, SEATS.length);
    const selected = seated.findIndex((member) => member.id === selectedId);
    if (selected >= 0) return selected;
    const route = patrolRoute(seated);
    return route.length ? route[cycle % route.length] : -1;
  }

  // エラーの席と稼働中の席を交互に回る。回る先が1席しかなければ、待機中の席にも立ち寄る
  function patrolRoute(seated) {
    const seatsWith = (status) => seated
      .map((member, index) => (member.status === status && SEATS[index].stand ? index : -1))
      .filter((index) => index >= 0);
    const errors = seated.flatMap((member, index) => (member.status === 'error' ? [index] : []));
    const working = seatsWith('working');
    const route = errors.length && working.length
      ? working.flatMap((index) => [...errors, index])
      : [...errors, ...working];
    return route.length === 1 ? [...route, ...seatsWith('idle')] : route;
  }

  function poseFor(member, index) {
    if (!member) return 'sleep';
    if (member.status === 'error') return 'panic';
    if (member.status === 'working') return SEATS[index].pose;
    return 'rest';
  }

  function setPose(pose) {
    if (pose === shownPose) return;
    shownPose = pose;
    boy.dataset.pose = pose;
    boy.src = `${SPRITES}/${pose}.png`;
  }

  // 歩く間は進む向きに反転して跳ね、着いたら移動中に決まった最新のポーズへ変える
  function walkTo(target, pose) {
    boy.style.setProperty('--face', target[0] < boySpot[0] ? -1 : 1);
    boySpot = target;
    place(boy, target);
    arrivalPose = pose;
    walking = true;
    boy.classList.add('walking');
    setPose('thumbs');
    clearTimeout(walkTimer);
    walkTimer = setTimeout(() => {
      walking = false;
      boy.classList.remove('walking');
      boy.style.removeProperty('--face');
      setPose(arrivalPose);
    }, MOVE_MS);
  }

  function dogPose(staff) {
    if (staff.some((member) => member.status === 'error')) return 'dog_bark';
    if (!staff.some((member) => member.status === 'working')) return 'dog_sleep';
    return 'dog_sit';
  }

  // 戻り値は、Vault Boyが今いる席の番号(誰の席にもいなければ -1)
  function update(staff, selectedId) {
    const index = chooseSeat(staff, selectedId);
    const member = staff[index];
    const pose = poseFor(member, index);
    const target = SEATS[index]?.stand || SEATS[index]?.visit || boySpot;

    if (target !== boySpot) walkTo(target, pose);
    else if (walking) arrivalPose = pose;
    else setPose(pose);

    SEATS.forEach((seat, i) => {
      const status = staff[i]?.status || 'unknown';
      lamps[i].dataset.status = status;
      if (screens[i]) {
        screens[i].classList.toggle('error', status === 'error');
        screens[i].innerHTML = SCREEN_TEXT[status];
      }
    });

    const nextDog = dogPose(staff);
    if (dog.dataset.pose !== nextDog) {
      dog.dataset.pose = nextDog;
      dog.src = `${SPRITES}/${nextDog}.png`;
    }
    return index;
  }

  function advance() {
    cycle += 1;
  }

  function bubbleAt(index) {
    if (index === 0) return SECRETARY_BUBBLE;
    return [boySpot[0], boySpot[1] - BOY_HEIGHT];
  }

  return { WIDTH, HEIGHT, SEATS, SECRETARY_BUBBLE, init, update, advance, bubbleAt };
})();
