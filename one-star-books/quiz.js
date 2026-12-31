// Each review is an original clue, never a quotation from an edition.
const zh = document.documentElement.lang === 'zh-Hant';
const say = (en, ch) => zh ? ch : en;
const books = [
  {
    id: 'metamorphosis-kafka', options: [3, 0, 4],
    title: say('The Metamorphosis', '變形記'),
    subject: say('Morning commute', '通勤體驗'),
    complaint: say('Woke up with more legs than I knew what to do with. Still missed the five o’clock train.', '睡了一覺，多長了好幾條腿。結果連早上五點那班火車都沒趕上。'),
    note: say('At the start of Kafka’s story, Gregor has a completely different body. He’s still doing the maths on the train timetable.', '卡夫卡筆下的格里高爾醒來時，身體已經完全變了。他卻還在算自己趕得上哪一班火車。')
  },
  {
    id: 'pride-and-prejudice', options: [1, 4, 2],
    title: say('Pride and Prejudice', '傲慢與偏見'),
    subject: say('Marriage proposal', '求婚現場'),
    complaint: say('He made a remarkably good case for why he shouldn’t marry me. He seemed quite put out when I agreed.', '他花了好大一番工夫，解釋自己為什麼不該娶我。我表示同意，他倒不高興了。'),
    note: say('In his first proposal, Darcy brings up his objections to Elizabeth’s family. He expects a different answer.', '達西第一次向伊麗莎白求婚，還特地提起她的家世有多不合適。')
  },
  {
    id: 'journey-to-the-west', options: [5, 3, 2],
    title: say('Journey to the West', '西遊記'),
    subject: say('Hat sizing', '帽子尺寸'),
    complaint: say('Only one size. Only one setting, tighter. And the voice controls are paired to my boss.', '只有一個尺寸，只能調緊，不能調鬆。最糟的是，語音控制還綁定了我上司的聲音。'),
    note: say('In chapter 14, Monkey puts on a cap. When his master recites a spell, the band around Monkey’s head tightens.', '第十四回裡，孫悟空戴上了帽子。師父一念緊箍咒，悟空就頭痛得受不了。')
  },
  {
    id: 'gullivers-travels', options: [2, 3, 1],
    title: say('Gulliver’s Travels', '格列佛遊記'),
    subject: say('Beach holiday', '海灘假期'),
    complaint: say('I fell asleep on the grass after a shipwreck. By morning the locals had tied down everything, right down to my hair.', '船難後在岸邊的草地睡了一覺。當地人怕我跑掉，手腳綁好還不夠，連頭髮都綁在地上。'),
    note: say('On the first voyage Gulliver wakes in Lilliput. The people are tiny. The number of ropes is a different matter.', '格列佛第一次出海，漂到了小人國。小人國的居民個頭雖小，綁起人來可一點也不馬虎。')
  },
  {
    id: 'i-am-a-cat', options: [0, 5, 4],
    title: say('I Am a Cat', '我是貓'),
    subject: say('Room and board', '寄宿家庭'),
    complaint: say('I live with a teacher. He’s got a whole study full of books and still can’t find one word to call me.', '我借住在一個老師家裡。他有一整間書房，到現在卻連個名字都沒幫我取。'),
    note: say('Natsume Sōseki’s narrator has plenty to say about the teacher and his visitors. A name, however, is missing from the very first page.', '夏目漱石讓一隻貓來說故事。牠把老師和朋友的事講得一清二楚，開頭卻先交代自己還沒有名字。')
  },
  {
    id: 'don-quixote', options: [5, 1, 0],
    title: say('Don Quixote', '唐吉訶德'),
    subject: say('Assistant position', '隨行助理'),
    complaint: say('I told him they were windmills. He charged anyway. Apparently the job also involves picking him up afterwards.', '我都說了那是風車，他還是衝了過去。應徵的時候可沒說還要負責把他從地上扶起來。'),
    note: say('Sancho tries to warn his master. Don Quixote sees giants where Sancho sees windmills.', '桑丘看到的是風車，唐吉訶德看到的卻是一群巨人。')
  }
];

const get = id => document.getElementById(id);
const readerURL = book => 'https://lachlan.lazying.art/Bunko/?book=' + book.id;
const field = document.querySelector('textarea');
const first = /^#q[1-6]$/.test(location.hash) ? Number(location.hash[2]) - 1 : 0;
let played = 0;
let score = 0;
let active;

function showQuestion() {
  const i = (first + played) % books.length;
  const book = books[i];
  active = book;
  get('switch').hash = 'q' + (i + 1);
  get('count').textContent = say('REVIEW', '第') + ' 0' + (played + 1) + ' / 0' + books.length + say('', ' 題');
  get('subject').textContent = book.subject;
  get('review').textContent = book.complaint;
  get('status').textContent = '';
  field.value = '';
  field.hidden = true;
  get('answer').hidden = true;
  get('finish').hidden = true;
  get('desk').hidden = false;
  get('choices').replaceChildren();
  for (const option of book.options) {
    const button = document.createElement('button');
    button.textContent = books[option].title;
    button.addEventListener('click', () => {
      if (book !== active || !get('answer').hidden) return;
      const hit = i === option;
      if (hit) score++;
      played++;
      for (const child of get('choices').children) child.disabled = true;
      get('choices').hidden = true;
      get('verdict').textContent = (hit ? say('You got it! ', '答對了！') : say('It was ', '答案是')) + say(book.title, '《' + book.title + '》');
      get('notes').textContent = book.note;
      get('reader').href = readerURL(book);
      get('next').textContent = played === books.length ? say('See your score', '看成績') : say('Next clue →', '下一題 →');
      get('answer').hidden = false;
      get('verdict').focus();
    });
    get('choices').append(button);
  }
  get('choices').hidden = false;
}

get('copy').addEventListener('click', async () => {
  const book = active;
  const link = new URL(location.pathname, location.origin);
  link.hash = 'q' + (books.indexOf(book) + 1);
  const text = '★☆☆☆☆ ' + book.subject + '\n' + book.complaint + '\n\n' + say('Guess the book', '猜猜是哪本書') + '\n' + link;
  try {
    await navigator.clipboard.writeText(text);
    if (active === book) get('status').textContent = say('Copied without the answer', '已複製，沒有附答案');
  } catch {
    if (active !== book) return;
    get('status').textContent = say('Select and copy below', '請在下方選取並複製');
    field.value = text;
    field.hidden = false;
    field.select();
  }
});

get('next').addEventListener('click', () => {
  if (played < books.length) {
    showQuestion();
    get('subject').focus();
  } else {
    get('desk').hidden = true;
    get('finish').hidden = false;
    get('score').textContent = say('You got ' + score + ' out of 6', '六題裡，你答對了 ' + score + ' 題');
    const list = document.querySelector('#finish ul');
    list.replaceChildren();
    for (const book of books) {
      const li = document.createElement('li');
      const link = get('reader').cloneNode();
      link.removeAttribute('id');
      link.href = readerURL(book);
      link.textContent = book.title + ' ↗';
      li.append(link);
      list.append(li);
    }
    get('score').focus();
  }
});

get('again').addEventListener('click', () => {
  score = played = 0;
  showQuestion();
  get('subject').focus();
});
showQuestion();

const demo = get('walkthrough');
demo.addEventListener('toggle', () => {
  if (!demo.open) demo.querySelector('video').pause();
});
