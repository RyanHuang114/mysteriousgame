/* ResearchCatalog：科研主题、期刊和学科映射。 */

import { Journal, ResearchTopic } from '../entities.js';
import { jdouble } from '../util.js';
import { aliassubject } from './academicsSystem.js';


/* ==================== 研究主题列表 ==================== */
export const researchtopics = [];

function addTopic(subject, name, difficulty, days, reward, workload) {
  researchtopics.push(new ResearchTopic(subject, name, difficulty, days, reward, workload));
}

addTopic('文学', '中英网络流行语的翻译与校园接受度调查', 3.0, 25, 4.0, 4.0);
addTopic('文学', '英文小说改编电影的字幕文化词翻译比较', 4.0, 30, 5.0, 5.0);
addTopic('文学', '中学生英语口语焦虑与课堂发言意愿调查', 3.0, 30, 4.5, 4.0);
addTopic('数学', '校园垃圾分类点的最短路线与选址优化', 5.0, 30, 5.0, 5.0);
addTopic('数学', '中学生睡眠时间与考试成绩的统计分析', 3.5, 25, 4.5, 4.0);
addTopic('数学', '校园植物中的斐波那契/黄金分割测量', 4.0, 25, 4.5, 4.5);
addTopic('物理', '不同材料与厚度的隔音效果测试', 4.0, 30, 5.0, 5.0);
addTopic('物理', '教室自然采光与遮阳方案的效果测量', 3.5, 30, 4.5, 4.5);
addTopic('物理', '纸飞机/降落伞形状与下落时间的关系', 3.0, 25, 4.0, 4.0);
addTopic('化学', '温度与品牌对维C泡腾片溶解速度的影响', 3.5, 25, 4.5, 4.0);
addTopic('化学', '校园周边土壤/水样的pH与简易水质检测', 4.0, 30, 5.0, 5.0);
addTopic('化学', '自制水果电池的电压与影响因素', 4.0, 30, 5.0, 5.0);
addTopic('生物', '校园植物叶形/叶脉与光照环境的观察', 3.0, 25, 4.0, 4.0);
addTopic('生物', '温度/光照对绿豆种子发芽的影响', 3.5, 25, 4.5, 4.5);
addTopic('生物', '校园蚂蚁觅食路线与食物偏好观察', 3.0, 30, 4.5, 4.0);
addTopic('历史', '本地老街/老建筑的历史变迁调查', 4.0, 30, 5.0, 4.5);
addTopic('历史', '从家谱/老照片看家庭居住方式变化', 3.5, 30, 4.5, 4.5);
addTopic('历史', '课本历史事件在影视作品中的呈现比较', 4.0, 30, 4.5, 5.0);
addTopic('地理', '校园/社区不同下垫面的温度与湿度测量', 4.0, 30, 5.0, 5.0);
addTopic('地理', '本地奶茶店/便利店分布与选址调查', 3.5, 30, 4.5, 4.5);
addTopic('地理', '校园积水点与雨水径流路径观察', 4.0, 30, 4.5, 5.0);
addTopic('文学', '网络流行语在校园的使用与态度调查', 3.0, 25, 4.0, 4.0);
addTopic('文学', '本地方言词汇/童谣的收集与整理', 3.5, 30, 4.5, 4.5);
addTopic('文学', '课本古诗中月/雨意象的统计与赏析', 3.5, 30, 4.5, 4.5);
addTopic('计算机', '校园垃圾分类/食堂排队网页或小程序原型', 5.0, 30, 5.5, 6.0);
addTopic('计算机', '用Python分析学生作息与成绩数据', 4.0, 30, 5.0, 5.0);
addTopic('计算机', '不同排序/查找算法在校园数据中的效率比较', 4.5, 30, 5.0, 5.5);
addTopic('经济', '校园自动售货机/奶茶店价格与销量调查', 3.5, 30, 5.0, 4.5);
addTopic('经济', '中学生零花钱使用与消费观调查', 3.0, 25, 4.0, 4.0);
addTopic('经济', '校园跳蚤市场/二手交易的定价实验', 4.0, 30, 5.0, 5.0);
addTopic('AP Psychology', '睡眠时间与记忆力/学习效率调查', 3.5, 25, 4.5, 4.0);
addTopic('AP Psychology', '背景音乐/颜色对做题正确率的影响', 4.0, 30, 5.0, 4.5);
addTopic('AP Psychology', '社交媒体使用与心情/注意力调查', 3.5, 30, 4.5, 4.5);


export function journalsFor(subject) {
  const list = [];
  if (subject === '英语' || subject === '文学') {
    list.push(new Journal('Journal of Language and Literature Studies', 2, 1.8));
    list.push(new Journal('Applied Linguistics Review', 1, 3.2));
    list.push(new Journal('English Today', 2, 2.0));
    list.push(new Journal('Literary Studies Quarterly', 3, 1.2));
    list.push(new Journal('Journal of English for Academic Purposes', 1, 2.8));
  } else if (subject === '数学') {
    list.push(new Journal('Journal of Mathematical Analysis and Applications', 1, 2.6));
    list.push(new Journal('Mathematics Letters', 2, 1.9));
    list.push(new Journal('Applied Mathematics and Computation', 1, 4.0));
    list.push(new Journal('Mathematical Methods in the Applied Sciences', 2, 2.4));
    list.push(new Journal('Journal of Number Theory', 2, 1.5));
  } else if (subject === '物理') {
    list.push(new Journal('Physical Review Letters', 1, 8.6));
    list.push(new Journal('Journal of Applied Physics', 2, 3.2));
    list.push(new Journal('Physics Letters A', 2, 2.4));
    list.push(new Journal('European Physical Journal C', 1, 4.4));
    list.push(new Journal('American Journal of Physics', 2, 1.5));
  } else if (subject === '化学') {
    list.push(new Journal('Journal of the American Chemical Society', 1, 15.0));
    list.push(new Journal('Journal of Chemical Education', 2, 2.0));
    list.push(new Journal('Chemical Physics Letters', 2, 2.5));
    list.push(new Journal('Green Chemistry', 1, 9.8));
    list.push(new Journal('Journal of Physical Chemistry A', 2, 2.9));
  } else if (subject === '生物') {
    list.push(new Journal('Nature', 1, 64.8));
    list.push(new Journal('Biology Letters', 1, 3.0));
    list.push(new Journal('Journal of Experimental Biology', 2, 2.8));
    list.push(new Journal('Ecology', 1, 4.5));
    list.push(new Journal('BMC Biology', 2, 4.0));
  } else if (subject === '历史') {
    list.push(new Journal('Journal of Historical Studies', 2, 1.5));
    list.push(new Journal('History Today', 3, 0.8));
    list.push(new Journal('Past & Present', 1, 2.0));
    list.push(new Journal('The American Historical Review', 1, 2.2));
    list.push(new Journal('Journal of Social History', 2, 1.4));
  } else if (subject === '地理') {
    list.push(new Journal('Geographical Research', 2, 2.0));
    list.push(new Journal('Annals of the Association of American Geographers', 1, 3.5));
    list.push(new Journal('Journal of Geographical Sciences', 2, 2.8));
    list.push(new Journal('Environment and Planning A', 1, 4.0));
    list.push(new Journal('Physical Geography', 3, 1.2));
  } else if (subject === '体育') {
    list.push(new Journal('Journal of Sports Sciences', 2, 2.8));
    list.push(new Journal('Medicine & Science in Sports & Exercise', 1, 4.5));
    list.push(new Journal('Sports Medicine', 1, 9.0));
    list.push(new Journal('Journal of Human Kinetics', 3, 1.5));
    list.push(new Journal('International Journal of Sports Science', 2, 2.2));
  } else if (subject === '语文') {
    list.push(new Journal('Chinese Literature: Essays, Articles, Reviews', 2, 1.2));
    list.push(new Journal('Journal of Chinese Literature and Culture', 2, 1.0));
    list.push(new Journal('Modern Chinese Literature and Culture', 1, 1.5));
    list.push(new Journal('文学评论', 2, 1.8));
    list.push(new Journal('中国语文', 2, 1.6));
  } else if (subject === '计算机') {
    list.push(new Journal('IEEE Transactions on Computers', 1, 3.6));
    list.push(new Journal('Journal of Machine Learning Research', 1, 6.0));
    list.push(new Journal('Computer', 2, 2.0));
    list.push(new Journal('ACM Computing Surveys', 1, 16.6));
    list.push(new Journal('Journal of Computer Science', 3, 1.2));
  } else if (subject === '经济') {
    list.push(new Journal('Economics Letters', 2, 2.0));
    list.push(new Journal('American Economic Review', 1, 10.5));
    list.push(new Journal('Journal of Economic Perspectives', 1, 7.0));
    list.push(new Journal('Applied Economics', 3, 1.5));
    list.push(new Journal('Journal of Behavioral Economics', 2, 1.8));
  } else if (subject === 'AP Psychology') {
    list.push(new Journal('Journal of Psychology', 2, 2.5));
    list.push(new Journal('Psychological Science', 1, 6.0));
    list.push(new Journal('Frontiers in Psychology', 2, 3.0));
    list.push(new Journal('Journal of Applied Psychology', 1, 9.0));
    list.push(new Journal('Psychology Today', 4, 0.5));
  } else {
    list.push(new Journal('International Journal of Research', 3, 1.0));
    list.push(new Journal('Journal of Academic Studies', 2, 1.5));
    list.push(new Journal('Science and Society', 2, 2.0));
    list.push(new Journal('Research Letters', 3, 1.2));
    list.push(new Journal('Global Journal of Science', 4, 0.8));
  }
  return list;
}


export function researchsubject(subject) {
  if (subject === null) return '';
  if (subject === '英语' || subject === '语文' || subject === '文学') return '文学';
  return subject;
}

export function topicsfor(subject) {
  const list = [];
  for (let i = 0; i < researchtopics.length; i++) {
    if (researchsubject(researchtopics[i].subject) === researchsubject(subject)) list.push(researchtopics[i]);
  }
  return list;
}


export function ispaperonly(subject) {
  subject = aliassubject(subject);
  return subject === '英语' || subject === '经济' || subject === '历史'
    || subject === '地理' || subject === '生物'
    || subject === 'AP Microeconomics' || subject === 'AP Macroeconomics';
}

export function formatdiff(d) {
  if (d === Math.floor(d)) return String(Math.trunc(d));
  return jdouble(d);
}

export function installResearchTopics(topics) {
  researchtopics.length = 0;
  for (let i = 0; i < topics.length; i++) researchtopics.push(topics[i]);
}
