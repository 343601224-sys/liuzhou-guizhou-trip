"use client";

import { useEffect, useMemo, useState } from "react";

type Stop = {
  time: string;
  title: string;
  detail: string;
  type: "train" | "food" | "sight" | "stay";
  city: string;
  map?: string;
};

type Day = {
  day: string;
  short: string;
  city: string;
  title: string;
  note: string;
  stops: Stop[];
};

type CurrentWeather = {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  precipitation: number;
  weather_code: number;
  wind_speed_10m: number;
};

const weatherLocations = [
  { name: "柳州", note: "市区行程", latitude: 24.3264, longitude: 109.4281 },
  { name: "贵阳", note: "市区行程", latitude: 26.647, longitude: 106.6302 },
  { name: "安顺", note: "黄果树行程", latitude: 26.2456, longitude: 105.934 },
] as const;

const weatherLabel = (code: number) => {
  if (code === 0) return { icon: "○", label: "晴朗" };
  if (code <= 3) return { icon: "◒", label: code === 1 ? "晴间多云" : "多云" };
  if (code <= 48) return { icon: "≋", label: "雾" };
  if (code <= 57) return { icon: "·", label: "细雨" };
  if (code <= 67) return { icon: "〽", label: "有雨" };
  if (code <= 77) return { icon: "✳", label: "有雪" };
  if (code <= 82) return { icon: "〽", label: "阵雨" };
  if (code <= 86) return { icon: "✳", label: "阵雪" };
  return { icon: "ϟ", label: "雷雨" };
};

const travelAdvice = (current: CurrentWeather) => {
  const advice: string[] = [];
  if (current.apparent_temperature >= 32) advice.push("轻薄透气衣物");
  else if (current.apparent_temperature >= 25) advice.push("短袖为主");
  else if (current.apparent_temperature >= 18) advice.push("备一件薄外套");
  else advice.push("穿保暖外套");

  if (current.precipitation > 0 || (current.weather_code >= 51 && current.weather_code <= 99)) advice.push("带雨具与防滑鞋");
  else if (current.weather_code <= 2 && current.temperature_2m >= 25) advice.push("注意防晒补水");
  else advice.push("折叠伞随身备用");

  if (current.relative_humidity_2m >= 85) advice.push("湿度高，备速干衣物");
  else if (current.wind_speed_10m >= 25) advice.push("风大，避开临水高处");
  else advice.push("适合轻量步行装备");
  return advice;
};

const amapSearch = (keyword: string, city: string) =>
  `https://uri.amap.com/search?keyword=${encodeURIComponent(keyword)}&city=${encodeURIComponent(city)}&callnative=1`;

const days: Day[] = [
  {
    day: "D1",
    short: "柳州初见",
    city: "广州 → 柳州",
    title: "高铁抵达，先吃粉再看柳江夜景",
    note: "住五星步行街／城中区，夜宵和夜景最方便。",
    stops: [
      { time: "08:00–11:37", title: "广州南 → 柳州", detail: "参考 D3752，约3小时37分；班次与票价以出发日12306为准。", type: "train", city: "广州" },
      { time: "12:30", title: "文惠桥头大华干捞粉", detail: "肉丁、花生与特调捞汁，综合分4.78。", type: "food", city: "柳州", map: amapSearch("文惠桥头大华干捞粉", "柳州") },
      { time: "14:00–17:00", title: "柳侯公园＋柳州博物馆", detail: "从柳宗元故事切入柳州历史，两个景点顺路安排。", type: "sight", city: "柳州", map: amapSearch("柳侯公园", "柳州") },
      { time: "18:00", title: "金弟炒螺蛳粉", detail: "现点现炒、锅气足，综合分4.86。", type: "food", city: "柳州", map: amapSearch("金弟炒螺蛳粉", "柳州") },
      { time: "19:30–21:00", title: "马鞍山公园＋柳江夜景", detail: "俯瞰柳江U形弯；喷泉场次当天再确认。", type: "sight", city: "柳州", map: amapSearch("马鞍山公园", "柳州") },
    ],
  },
  {
    day: "D2",
    short: "山水工业",
    city: "柳州",
    title: "喀斯特山水、工业记忆与古镇灯火",
    note: "龙潭公园多石阶，建议穿防滑鞋；博物馆通常周一闭馆。",
    stops: [
      { time: "08:00–11:30", title: "龙潭公园", detail: "24座奇峰环抱镜湖与双潭，建议从北门进，慢走约3小时。", type: "sight", city: "柳州", map: amapSearch("龙潭公园", "柳州") },
      { time: "12:00", title: "新实惠牛肉牛杂火锅", detail: "凉拌牛杂、香茅焖锅，综合分4.78。", type: "food", city: "柳州", map: amapSearch("新实惠牛肉牛杂火锅 窑埠古镇店", "柳州") },
      { time: "14:30–16:30", title: "柳州工业博物馆", detail: "看五菱早期生产线，理解柳州的工业城市底色。", type: "sight", city: "柳州", map: amapSearch("柳州工业博物馆", "柳州") },
      { time: "17:00–20:00", title: "窑埠古镇", detail: "等19:00后亮灯，拍龙城阁与柳江倒影。", type: "sight", city: "柳州", map: amapSearch("窑埠古镇", "柳州") },
      { time: "20:15", title: "曹妹螺蛳粉／张飞木薯羹", detail: "一咸一甜，作为柳州夜宵收尾。", type: "food", city: "柳州", map: amapSearch("曹妹螺蛳粉 柳锌总店", "柳州") },
    ],
  },
  {
    day: "D3",
    short: "前往贵阳",
    city: "柳州 → 贵阳",
    title: "上午补逛，下午顺着贵广线进入贵州",
    note: "贵阳住喷水池／小十字，晚餐、散步和第二天出发都方便。",
    stops: [
      { time: "08:30–11:00", title: "柳州自由补逛", detail: "补看博物馆、五星街，或购买螺蛳粉伴手礼。", type: "sight", city: "柳州", map: amapSearch("五星商业步行街", "柳州") },
      { time: "11:30", title: "秋水螺蛳粉", detail: "经典汤粉，综合分4.69，提早吃完再进站。", type: "food", city: "柳州", map: amapSearch("秋水螺蛳粉", "柳州") },
      { time: "14:03–17:57", title: "柳州 → 贵阳东", detail: "参考 D1796，约3小时54分；铁路调图后可能变化。", type: "train", city: "柳州" },
      { time: "19:15", title: "贵厨酸汤牛肉", detail: "现切牛肉、红酸汤与酸汤泡饭，综合分4.90。", type: "food", city: "贵阳", map: amapSearch("贵厨酸汤牛肉 小十字店", "贵阳") },
      { time: "20:30–21:30", title: "甲秀楼夜景＋青云市集", detail: "古楼灯影与夜市烟火，抵达当晚轻松散步。", type: "sight", city: "贵阳", map: amapSearch("甲秀楼", "贵阳") },
    ],
  },
  {
    day: "D4",
    short: "黄果树",
    city: "贵阳 → 安顺",
    title: "把贵州最震撼的一天留给瀑布群",
    note: "分时门票与水帘洞时段要提前约；雨季用雨衣比雨伞方便。",
    stops: [
      { time: "06:30", title: "贵阳北 → 安顺西", detail: "高铁约30分钟，再乘景区接驳约45–60分钟；也可订市区直通车。", type: "train", city: "贵阳" },
      { time: "08:30–11:00", title: "黄果树大瀑布", detail: "优先匹配水帘洞预约时段，再走正面与侧面观瀑台。", type: "sight", city: "安顺", map: amapSearch("黄果树风景名胜区", "安顺") },
      { time: "11:30–15:30", title: "天星桥", detail: "时间有限也建议走下半程，银链坠潭瀑布是精华。", type: "sight", city: "安顺", map: amapSearch("天星桥景区", "安顺") },
      { time: "16:00–17:00", title: "陡坡塘瀑布", detail: "完成瀑布群环线后接驳返回贵阳。", type: "sight", city: "安顺", map: amapSearch("陡坡塘瀑布", "安顺") },
      { time: "20:00", title: "南门口肠旺面／但家香酥鸭", detail: "回贵阳后用一份本地夜宵补充体力。", type: "food", city: "贵阳", map: amapSearch("南门口肠旺面 护国路店", "贵阳") },
    ],
  },
  {
    day: "D5",
    short: "贵阳精华",
    city: "贵阳",
    title: "黔灵山看城，青岩古镇吃到最后",
    note: "若想当天返广州，建议删去青岩，改订午后动车；玩足3天则多住一晚。",
    stops: [
      { time: "08:00–10:45", title: "黔灵山公园", detail: "弘福寺、山顶视野与黔灵湖；不要手提透明食品袋。", type: "sight", city: "贵阳", map: amapSearch("黔灵山公园", "贵阳") },
      { time: "11:15", title: "南门口肠旺面", detail: "肥肠、血旺与脆哨一碗齐，综合分4.73。", type: "food", city: "贵阳", map: amapSearch("南门口肠旺面 护国路店", "贵阳") },
      { time: "12:30–13:30", title: "取行李，前往青岩", detail: "从市中心出发，预留约1小时交通。", type: "stay", city: "贵阳" },
      { time: "14:30–17:30", title: "青岩古镇", detail: "走背街石巷与城墙，尝卤猪脚和糕粑稀饭。", type: "sight", city: "贵阳", map: amapSearch("青岩古镇", "贵阳") },
      { time: "18:00后", title: "行程结束", detail: "返回贵阳市区住宿，次日从贵阳北轻松返程。", type: "stay", city: "贵阳" },
    ],
  },
];

const attractionPhotos: Record<string, { src: string; alt: string; source: string }> = {
  "龙潭公园": {
    src: `${import.meta.env.BASE_URL}attractions/longtan-park.jpg`,
    alt: "柳州龙潭公园湖泊与喀斯特山景",
    source: "https://commons.wikimedia.org/wiki/File:%E9%BE%99%E6%BD%AD%E5%B1%B1%E6%B0%B4%E8%B5%9B%E6%A1%82%E6%9E%97_-_panoramio.jpg",
  },
  "柳州博物馆": {
    src: `${import.meta.env.BASE_URL}attractions/liuzhou-museum.jpg`,
    alt: "柳州博物馆建筑俯瞰",
    source: "https://commons.wikimedia.org/wiki/File:View_of_Liuzhou_Museum_from_Above.jpg",
  },
  "柳州工业博物馆": {
    src: `${import.meta.env.BASE_URL}attractions/liuzhou-industrial-museum.jpg`,
    alt: "柳州工业博物馆蒸汽机车展品",
    source: "https://commons.wikimedia.org/wiki/File:China_Railways_SY_1504_20180114_01.jpg",
  },
  "马鞍山公园": {
    src: `${import.meta.env.BASE_URL}attractions/maanshan-park.jpg`,
    alt: "柳州马鞍山公园入口",
    source: "https://commons.wikimedia.org/wiki/File:%E6%9F%B3%E5%B7%9E%E9%A9%AC%E9%9E%8D%E5%B1%B1%E5%85%AC%E5%9B%AD.jpg",
  },
  "窑埠古镇": {
    src: `${import.meta.env.BASE_URL}attractions/yaobu-town.jpg`,
    alt: "柳州窑埠古镇璀璨夜景",
    source: "https://www.sohu.com/a/496985542_121124399",
  },
  "黔灵山公园": {
    src: `${import.meta.env.BASE_URL}attractions/qianling-mountain.jpg`,
    alt: "贵阳黔灵山公园猕猴",
    source: "https://commons.wikimedia.org/wiki/File:Macaca_mulatta_in_Qianling_Mountain,_Guiyang_(2005-04-26).jpg",
  },
  "甲秀楼": {
    src: `${import.meta.env.BASE_URL}attractions/jiaxiu-tower.jpg`,
    alt: "贵阳甲秀楼古建筑",
    source: "https://commons.wikimedia.org/wiki/File:%E7%94%B2%E7%A7%80%E6%A5%BC_(28692997421).jpg",
  },
  "黄果树风景名胜区": {
    src: `${import.meta.env.BASE_URL}attractions/huangguoshu.jpg`,
    alt: "黄果树瀑布夜游景观",
    source: "https://commons.wikimedia.org/wiki/File:Huangguoshu_Waterfall_during_night_tour_(20230403210211).jpg",
  },
  "贵州省博物馆": {
    src: `${import.meta.env.BASE_URL}attractions/guizhou-museum.jpg`,
    alt: "贵州省博物馆外观",
    source: "https://commons.wikimedia.org/wiki/File:%E8%B4%B5%E5%B7%9E%E7%9C%81%E5%8D%9A%E7%89%A9%E9%A6%86.jpg",
  },
  "青岩古镇": {
    src: `${import.meta.env.BASE_URL}attractions/qingyan-town.jpg`,
    alt: "贵阳青岩古镇石板街",
    source: "https://commons.wikimedia.org/wiki/File:Qingyan_Ancient_Town,_Guiyang.jpg",
  },
};

const rankings = {
  food: {
    柳州: [
      ["金弟炒螺蛳粉", "4.86", "现炒螺蛳粉、软烂鸭脚"],
      ["新实惠牛肉牛杂火锅", "4.78", "凉拌牛杂、香茅焖锅"],
      ["文惠桥头大华干捞粉", "4.78", "肉丁花生干捞粉"],
      ["曹妹螺蛳粉", "4.74", "酸笋、腐竹与丰富配料"],
      ["秋水螺蛳粉", "4.69", "经典柳州汤粉"],
    ],
    贵州: [
      ["贵厨酸汤牛肉", "4.90", "现切牛肉、红酸汤"],
      ["玉珍酸笋火锅", "4.87", "酸笋番茄锅底"],
      ["老凯俚酸汤鱼", "4.77", "江团鱼、贵州小吃拼盘"],
      ["南门口肠旺面", "4.73", "肥肠、血旺、脆哨"],
      ["但家香酥鸭", "4.73", "现炸香酥鸭、花椒麻香"],
    ],
  },
  sight: {
    柳州: [
      ["龙潭公园", "4.91", "奇峰、镜湖、双潭与风雨桥"],
      ["柳州博物馆", "4.82", "城市史、柳宗元史料"],
      ["柳州工业博物馆", "4.78", "五菱生产线、工业记忆"],
      ["马鞍山公园", "4.76", "柳江U形弯与城市夜景"],
      ["窑埠古镇", "4.75", "龙城阁、夜市、柳江倒影"],
    ],
    贵州: [
      ["黔灵山公园", "4.90", "弘福寺、城市视野、猕猴"],
      ["甲秀楼", "4.87", "南明河古楼与灯光倒影"],
      ["黄果树风景名胜区", "4.81", "大瀑布、水帘洞、天星桥"],
      ["贵州省博物馆", "4.80", "苗族银饰、东汉铜车马"],
      ["青岩古镇", "4.62", "明代石头城、背街石巷"],
    ],
  },
} as const;

const attractionNotices = {
  柳州: [
    {
      name: "龙潭公园",
      hours: "每日 6:30–22:30",
      reservation: "常规免票、无需预约",
      alert: "强降雨时临水步道可能临时管控，出发当天再核对。",
      source: "https://www.liuzhou.gov.cn/zjlz/ywlz/lyjd/202109/t20210915_2915559.shtml",
    },
    {
      name: "柳州博物馆",
      hours: "周二至周日 9:00–17:00；16:00停止入馆",
      reservation: "个人免费参观；团队提前一周电话预约",
      alert: "周一闭馆，法定节假日及临展安排以馆方公告为准。",
      source: "https://lzbwg.org.cn/home/index/index.html",
    },
    {
      name: "柳州工业博物馆",
      hours: "周二至周日 9:00–17:00；周一闭馆",
      reservation: "微信公众号可预约7日内个人参观",
      alert: "室外展区与室内展馆时间不同，临时闭馆会在官网公告。",
      source: "https://wlt.gxzf.gov.cn/zfxxgk/fdzdgknr/bmcxfw/bwgcx1/t23402259.shtml",
    },
    {
      name: "马鞍山公园",
      hours: "公园全天开放；电梯约 9:00–21:50",
      reservation: "公园无需预约；电梯现场购票",
      alert: "雷雨、大风或设备检修时电梯和山顶区域可能临时调整。",
      source: "https://you.ctrip.com/sight/liuzhou143/69269335.html",
    },
    {
      name: "窑埠古镇",
      hours: "街区全年全天开放",
      reservation: "公共街区无需预约",
      alert: "商铺、展馆、活动和亮灯时间各自调整，夜游前建议核对。",
      source: "https://you.ctrip.com/sight/liuzhou143/5072656.html",
    },
  ],
  贵州: [
    {
      name: "黔灵山公园",
      hours: "每日入园 7:00–20:00",
      reservation: "必须在官方公众号或“贵客荟”实名预约",
      alert: "未预约无法入园；园内猕猴出没，请勿投喂或手提食物。",
      source: "https://www.gywb.cn/pages/web/2026/04/29/f99d86c25d164ca3863eb2d72fa0c4b1.html",
    },
    {
      name: "甲秀楼",
      hours: "避暑季7月21日起：周一14:00–18:00；其余9:00–18:00",
      reservation: "免票；按现场容量有序进入",
      alert: "夜景区域可晚间观赏，但楼内开放时间与沿河公共区域不同。",
      source: "https://www.sohu.com/a/1051622218_398039",
    },
    {
      name: "黄果树风景名胜区",
      hours: "暑期 6:30开园；大瀑布、陡坡塘18:30闭园",
      reservation: "“安旅通”预约门票；水帘洞需另约分时时段",
      alert: "强降雨时水帘洞、观景台及天星桥下半程可能临时管控。",
      source: "https://www.hgscn.com/hgs/jqgg/202607/20260709_07479175.shtml",
    },
    {
      name: "贵州省博物馆",
      hours: "7–8月9:00–18:00；周六至21:00；周一闭馆",
      reservation: "官方公众号或“贵州省博物馆门户”预约，提前10天",
      alert: "17:00停止日场入馆；周六夜场20:00停止入馆。",
      source: "https://gzmuseum.com/gbgg/202606/1406.html",
    },
    {
      name: "青岩古镇",
      hours: "收费景点约 8:30–17:30；古镇街区可夜间漫步",
      reservation: "建议提前实名购票；凭身份证或电子码入园",
      alert: "傍晚进入古镇不代表城楼、故居等室内收费景点仍开放。",
      source: "https://you.ctrip.com/sight/guiyang33/20403.html",
    },
  ],
} as const;

const prepItems = ["广州南→柳州高铁票", "柳州→贵阳动车票", "黄果树分时门票", "水帘洞预约时段", "身份证／充电宝／雨衣"];

const typeIcon: Record<Stop["type"], string> = {
  train: "行",
  food: "食",
  sight: "景",
  stay: "住",
};

export default function Home() {
  const [dayIndex, setDayIndex] = useState(0);
  const [rankType, setRankType] = useState<"food" | "sight">("food");
  const [rankCity, setRankCity] = useState<"柳州" | "贵州">("柳州");
  const [checked, setChecked] = useState<string[]>([]);
  const [shareText, setShareText] = useState("分享行程");
  const [weather, setWeather] = useState<Record<string, CurrentWeather>>({});
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState(false);
  const [weatherUpdatedAt, setWeatherUpdatedAt] = useState("");
  const [noticeCity, setNoticeCity] = useState<"柳州" | "贵州">("柳州");

  useEffect(() => {
    const saved = window.localStorage.getItem("trip-prep-checked");
    if (saved) setChecked(JSON.parse(saved));
  }, []);

  async function loadWeather() {
    setWeatherLoading(true);
    try {
      const entries = await Promise.all(weatherLocations.map(async (location) => {
        const params = new URLSearchParams({
          latitude: String(location.latitude),
          longitude: String(location.longitude),
          current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
          timezone: "Asia/Shanghai",
        });
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { cache: "no-store" });
        if (!response.ok) throw new Error("weather request failed");
        const result = await response.json() as { current: CurrentWeather };
        return [location.name, result.current] as const;
      }));
      setWeather(Object.fromEntries(entries));
      setWeatherUpdatedAt(new Intl.DateTimeFormat("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()));
      setWeatherError(false);
    } catch {
      setWeatherError(true);
    } finally {
      setWeatherLoading(false);
    }
  }

  useEffect(() => {
    void loadWeather();
    const timer = window.setInterval(() => void loadWeather(), 15 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const currentDay = days[dayIndex];
  const currentRanking = useMemo(() => rankings[rankType][rankCity], [rankType, rankCity]);

  function togglePrep(item: string) {
    const next = checked.includes(item) ? checked.filter((entry) => entry !== item) : [...checked, item];
    setChecked(next);
    window.localStorage.setItem("trip-prep-checked", JSON.stringify(next));
  }

  async function shareTrip() {
    const data = { title: "广州出发｜柳州×贵州旅行攻略", text: "5天4晚柳州＋贵阳＋黄果树手机攻略", url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(window.location.href);
        setShareText("链接已复制");
        window.setTimeout(() => setShareText("分享行程"), 1800);
      }
    } catch {
      setShareText("已取消分享");
      window.setTimeout(() => setShareText("分享行程"), 1800);
    }
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="返回顶部">
          <span className="brandMark" aria-hidden="true"><i /><i /><i /></span>
          <span className="brandName"><b>山水慢行</b><small>NATURE ROUTE</small></span>
        </a>
        <button className="shareButton" onClick={shareTrip}>{shareText}</button>
      </header>

      <section className="hero" id="top">
        <div className="heroGlow one" />
        <div className="heroGlow two" />
        <div className="heroContent">
          <p className="eyebrow"><span>ROUTE 01</span> 广州出发 · 5天4晚</p>
          <h1>柳州烟火<br />贵州山水</h1>
          <p className="heroCopy">把城市滋味与自然能量混进一条高铁短线。行程、口碑、地图与订票入口，手机随时查看。</p>
          <div className="route" aria-label="旅行路线">
            <span>广州南</span><b>→</b><span>柳州</span><b>→</b><span>贵阳</span><b>→</b><span>黄果树</span>
          </div>
          <div className="heroActions">
            <a className="primaryAction" href="https://www.12306.cn/index/" target="_blank" rel="noreferrer">打开12306 ↗</a>
            <a className="secondaryAction" href="#itinerary">查看每日行程</a>
          </div>
          <div className="heroStats">
            <div><strong>02</strong><span>座主城</span></div>
            <div><strong>05</strong><span>天行程</span></div>
            <div><strong>20</strong><span>高分口碑</span></div>
          </div>
        </div>
        <div className="heroStamp" aria-hidden="true">
          <span>FRESH TRIP GUIDE</span>
          <strong>05</strong>
          <p>DAYS<br />IN SOUTHWEST</p>
          <div><i /><i /><i /></div>
        </div>
      </section>

      <section className="weatherSection" id="weather" aria-labelledby="weather-title">
        <div className="weatherHeading">
          <div><p className="kicker">LIVE WEATHER</p><h2 id="weather-title">当地天气实况</h2></div>
          <div className="weatherActions">
            <span>{weatherUpdatedAt ? `${weatherUpdatedAt} 更新` : "正在获取最新天气"}</span>
            <button onClick={() => void loadWeather()} disabled={weatherLoading}>{weatherLoading ? "更新中" : "刷新"}</button>
          </div>
        </div>
        <div className="weatherGrid" aria-live="polite">
          {weatherLocations.map((location) => {
            const current = weather[location.name];
            const condition = current ? weatherLabel(current.weather_code) : null;
            return (
              <article className="weatherCard" key={location.name}>
                <div className="weatherCity"><div><strong>{location.name}</strong><span>{location.note}</span></div><b>{condition?.icon ?? "—"}</b></div>
                {current ? (
                  <>
                    <div className="weatherMain"><strong>{Math.round(current.temperature_2m)}°</strong><span>{condition?.label}<small>体感 {Math.round(current.apparent_temperature)}°</small></span></div>
                    <div className="weatherMeta"><span>湿度 {current.relative_humidity_2m}%</span><span>风速 {Math.round(current.wind_speed_10m)} km/h</span><span>降水 {current.precipitation} mm</span></div>
                    <div className="weatherAdvice">{travelAdvice(current).map((item) => <span key={item}>{item}</span>)}</div>
                  </>
                ) : <p className="weatherPlaceholder">{weatherError ? "暂时无法获取，请稍后刷新" : "正在连接天气服务…"}</p>}
              </article>
            );
          })}
        </div>
        <p className="weatherSource">天气为模型实况数据，出行前请结合当地预警；数据服务：<a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo ↗</a></p>
      </section>

      <section className="section" id="itinerary">
        <div className="sectionTitle">
          <div><p className="kicker">ITINERARY</p><h2>每天怎么走</h2></div>
          <span>点日期切换</span>
        </div>
        <div className="dayTabs" role="tablist" aria-label="选择旅行日期">
          {days.map((day, index) => (
            <button key={day.day} className={index === dayIndex ? "active" : ""} onClick={() => setDayIndex(index)} role="tab" aria-selected={index === dayIndex}>
              <strong>{day.day}</strong><span>{day.short}</span>
            </button>
          ))}
        </div>
        <article className="dayPanel">
          <div className="dayHeader"><div><p>{currentDay.city}</p><h3>{currentDay.title}</h3></div><span>{currentDay.day}</span></div>
          <div className="timeline">
            {currentDay.stops.map((stop) => (
              <div className="timelineItem" key={`${stop.time}-${stop.title}`}>
                <div className={`typeIcon ${stop.type}`} aria-hidden="true">{typeIcon[stop.type]}</div>
                <div className="stopCopy"><time>{stop.time}</time><h4>{stop.title}</h4><p>{stop.detail}</p></div>
                {stop.map && <a className="mapLink" href={stop.map} target="_blank" rel="noreferrer" aria-label={`在地图中打开${stop.title}`}>地图 ↗</a>}
              </div>
            ))}
          </div>
          <p className="dayNote"><b>TIP</b>{currentDay.note}</p>
        </article>
      </section>

      <section className="section rankSection" id="rankings">
        <div className="sectionTitle">
          <div><p className="kicker">RANKINGS</p><h2>高评分口碑榜</h2></div>
          <span>高德2025全年综合分</span>
        </div>
        <div className="segmented" aria-label="榜单类型">
          <button className={rankType === "food" ? "active" : ""} onClick={() => setRankType("food")}>餐厅 RESTAURANT</button>
          <button className={rankType === "sight" ? "active" : ""} onClick={() => setRankType("sight")}>景点 PLACES</button>
        </div>
        <div className="cityTabs" aria-label="榜单城市">
          {(["柳州", "贵州"] as const).map((city) => <button key={city} className={rankCity === city ? "active" : ""} onClick={() => setRankCity(city)}>{city}</button>)}
        </div>
        <div className={`rankList ${rankType === "sight" ? "scenicGrid" : ""}`}>
          {currentRanking.map((item, index) => {
            const photo = rankType === "sight" ? attractionPhotos[item[0]] : undefined;
            return (
              <article className={`rankCard ${photo ? "scenicCard" : ""}`} key={item[0]}>
                {photo && (
                  <div className="rankPhoto">
                    <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
                    <a href={photo.source} target="_blank" rel="noreferrer" aria-label={`查看${item[0]}图片来源`}>图片来源</a>
                  </div>
                )}
                <span className="rankNumber">{String(index + 1).padStart(2, "0")}</span>
                <div><h3>{item[0]}</h3><p>{item[2]}</p></div>
                <div className="rankScore"><strong>{item[1]}</strong><span>综合分</span></div>
                <a href={amapSearch(item[0], rankCity === "柳州" ? "柳州" : item[0].includes("黄果树") ? "安顺" : "贵阳")} target="_blank" rel="noreferrer">打开地图</a>
              </article>
            );
          })}
        </div>
        <p className="sourceNote">榜单优先保留本地特色与本线路可达性；贵州榜限定为本次“贵阳＋安顺”3天范围。</p>
      </section>

      <section className="section accessSection" id="access">
        <div className="sectionTitle">
          <div><p className="kicker">OPENING & BOOKING</p><h2>开放与预约提醒</h2></div>
          <span>资料核对至 2026.07.20</span>
        </div>
        <div className="accessNotice">
          <b>临时闭园提醒</b>
          <p>常规开放时间不等于当天一定开放。暴雨、雷电、设备检修或客流限额都可能触发临时管控；出发当天请点击每张卡片的“查最新公告”。</p>
        </div>
        <div className="cityTabs noticeTabs" aria-label="开放提醒城市">
          {(["柳州", "贵州"] as const).map((city) => <button key={city} className={noticeCity === city ? "active" : ""} onClick={() => setNoticeCity(city)}>{city}</button>)}
        </div>
        <div className="accessGrid">
          {attractionNotices[noticeCity].map((item, index) => (
            <article className="accessCard" key={item.name}>
              <div className="accessTop"><span>{String(index + 1).padStart(2, "0")}</span><h3>{item.name}</h3></div>
              <dl>
                <div><dt>开放</dt><dd>{item.hours}</dd></div>
                <div><dt>预约</dt><dd>{item.reservation}</dd></div>
              </dl>
              <p className="accessAlert"><b>注意</b>{item.alert}</p>
              <div className="accessActions">
                <a href={amapSearch(item.name, noticeCity === "柳州" ? "柳州" : item.name.includes("黄果树") ? "安顺" : "贵阳")} target="_blank" rel="noreferrer">打开地图</a>
                <a href={item.source} target="_blank" rel="noreferrer">查最新公告 ↗</a>
              </div>
            </article>
          ))}
        </div>
        <p className="sourceNote">开放时间会随季节、节假日和现场情况变化。本页将官方公告与当前可查信息整理为行前提醒，最终以景区当天通知为准。</p>
      </section>

      <section className="section" id="links">
        <div className="sectionTitle"><div><p className="kicker">QUICK LINKS</p><h2>旅途中随手打开</h2></div></div>
        <div className="linkGrid">
          <a href="https://www.12306.cn/index/" target="_blank" rel="noreferrer"><span>01</span><div><strong>铁路12306</strong><small>查询和购买高铁票</small></div><b>↗</b></a>
          <a href="https://trains.ctrip.com/TrainBooking/guangzhounan-liuzhou/gaotie/" target="_blank" rel="noreferrer"><span>02</span><div><strong>广州南—柳州</strong><small>参考班次与运行时间</small></div><b>↗</b></a>
          <a href="https://www.icauto.com.cn/chuxing/gtr_44201.html" target="_blank" rel="noreferrer"><span>03</span><div><strong>柳州—贵阳</strong><small>查看直达与中转方案</small></div><b>↗</b></a>
          <a href="https://www.gzastv.cn/ac/b/content_193050.shtml" target="_blank" rel="noreferrer"><span>04</span><div><strong>黄果树预约提醒</strong><small>门票及水帘洞预约说明</small></div><b>↗</b></a>
          <a href="https://www.amap.com/ranking/liuzhou" target="_blank" rel="noreferrer"><span>05</span><div><strong>柳州高德口碑榜</strong><small>查看最新美食变化</small></div><b>↗</b></a>
          <a href="https://www.amap.com/ranking/guiyang/scenic" target="_blank" rel="noreferrer"><span>06</span><div><strong>贵阳高德景点榜</strong><small>查看最新景点评分</small></div><b>↗</b></a>
        </div>
      </section>

      <section className="section prepSection" id="prep">
        <div className="sectionTitle"><div><p className="kicker">CHECKLIST</p><h2>出发前别漏掉</h2></div><span>{checked.length}/{prepItems.length} 已完成</span></div>
        <div className="prepList">
          {prepItems.map((item) => (
            <label key={item} className={checked.includes(item) ? "done" : ""}>
              <input type="checkbox" checked={checked.includes(item)} onChange={() => togglePrep(item)} />
              <span>{item}</span><b>{checked.includes(item) ? "✓" : ""}</b>
            </label>
          ))}
        </div>
        <p>勾选状态会保存在这台手机里。把网址添加到手机桌面后，就能像小程序一样随时打开。</p>
      </section>

      <footer><strong>山水慢行</strong><p>评分和交通信息可能变化，出发前请再次核对12306、景区通知及地图营业状态。</p></footer>

      <nav className="bottomNav" aria-label="页面导航">
        <a href="#itinerary"><span>01</span>行程</a>
        <a href="#rankings"><span>02</span>口碑</a>
        <a href="#access"><span>03</span>提醒</a>
        <a href="#prep"><span>04</span>清单</a>
      </nav>
    </main>
  );
}
