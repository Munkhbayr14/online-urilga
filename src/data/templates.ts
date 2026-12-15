import type {
  CategoryId,
  EventCategory,
  InvitationTemplate,
  ScheduleItem,
  TemplateOf,
} from "@/types/invitation";
import { designTrack } from "./music";

/* -------------------------------------------------------------------------- */
/*  Categories                                                                */
/* -------------------------------------------------------------------------- */

export const categories: readonly EventCategory[] = [
  {
    id: "wedding",
    name: "Хурим",
    description: "Хос залуусын хамгийн нандин өдөрт зориулсан тансаг урилга",
  },
  {
    id: "new-year",
    name: "Шинэ жил",
    description: "Байгууллага, хамт олны шинэ оны баяр, гала үдэшлэгт",
  },
  {
    id: "birthday",
    name: "Төрсөн өдөр",
    description: "Нэг насны ойгоос эхлээд жаран насны ойн баяр хүртэл",
  },
  {
    id: "haircut",
    name: "Үсний найр",
    description: "Сэвлэг үргээх ёслолд зориулсан уламжлалт, өлзийтэй урилга",
  },
  {
    id: "housewarming",
    name: "Байрны найр",
    description: "Шинэ байр, шинэ гэртээ ойр дотныхноо урих дулаахан найрын урилга",
  },
] as const;

/* -------------------------------------------------------------------------- */
/*  Shared schedules                                                          */
/* -------------------------------------------------------------------------- */

const weddingEveningSchedule: ScheduleItem[] = [
  { time: "16:30", title: "Зочдыг угтан авах", description: "Хүлээн авалтын коктейль, дурсамжийн зураг авалт" },
  { time: "17:00", title: "Гэрлэх ёслол", description: "Хос залуусын тангараг, бөгж солих ёслол" },
  { time: "18:00", title: "Хүндэтгэлийн зоог", description: "Эцэг эхийн үг, хүндэтгэлийн хундага" },
  { time: "19:30", title: "Анхны бүжиг", description: "Шинэ гэр бүлийн анхны вальс" },
  { time: "20:00", title: "Баяр цэнгэл", description: "Урлагийн тоглолт, бүжиг, хөгжилтэй тоглоом" },
];

const newYearGalaSchedule: ScheduleItem[] = [
  { time: "18:00", title: "Улаан хивсний угтлага", description: "Угтах ундаа, фото бүс" },
  { time: "19:00", title: "Албан ёсны нээлт", description: "Удирдлагын мэндчилгээ, оны тойм" },
  { time: "19:30", title: "Гала оройн зоог" },
  { time: "20:30", title: "Оны шилдгүүдийг шагнах", description: "Шилдэг ажилтан, шилдэг баг" },
  { time: "21:30", title: "Урлагийн тоглолт" },
  { time: "22:30", title: "DJ үдэшлэг, азын сугалаа" },
];

const haircutSchedule: ScheduleItem[] = [
  { time: "11:00", title: "Зочдыг угтах", description: "Цай, идээ барих" },
  {
    time: "11:30",
    title: "Сэвлэг үргээх ёслол",
    description: "Ахмад хүн хадагтай хайчаар эхлэн үргээж, ерөөл хэлнэ",
  },
  { time: "12:00", title: "Ерөөл, бэлэг өргөх", description: "Зочид үснээс нь хайчилж, ерөөл бэлгээ өргөнө" },
  { time: "12:30", title: "Хүндэтгэлийн зоог", description: "Ууц, бууз, уламжлалт идээ" },
  { time: "14:00", title: "Хүүхдийн тоглоом", description: "Шагай наадам, хөгжилтэй уралдаан" },
];

const housewarmingSchedule: ScheduleItem[] = [
  { time: "18:00", title: "Зочдыг угтах", description: "Шинэ гэрээ үзүүлж, угтах ундаагаар дайлна" },
  { time: "18:30", title: "Ерөөл, бэлэг өргөх", description: "Зочид шинэ гэрт ерөөл бэлгээ өргөнө" },
  { time: "19:00", title: "Найрын зоог", description: "Гэрийн хоол, амттан" },
  { time: "20:00", title: "Дуу хуур, тоглоом", description: "Дулаан яриа, хөгжилтэй тоглоом" },
  { time: "21:30", title: "Дурсамжийн зураг", description: "Шинэ гэртээ анхны гэр бүлийн зургаа авах" },
];

/* -------------------------------------------------------------------------- */
/*  Templates                                                                 */
/* -------------------------------------------------------------------------- */

const weddingTemplates: TemplateOf<"wedding">[] = [
  {
    id: "wedding-ivory",
    categoryId: "wedding",
    name: "Цагаан сарнай",
    badge: "Эрэлттэй",
    price: 49000,
    theme: {
      bgPrimary: "#FBF7F0",
      bgSecondary: "#F3EADB",
      textPrimary: "#3B2F2A",
      textSecondary: "#7A6A5E",
      accentColor: "#A8824A",
      envelopeColor: "#EADCC6",
      waxSealColor: "#8C1C2B",
      fontFamily: "serif",
      motif: "khaanKhatan",
      layout: "classic",
      falling: { kind: "roses", colors: ["#F2C4C4", "#F7DCCB", "#EBB9B0"] },
    },
    sampleData: {
      eyebrow: "Хуримын ёслолын урилга",
      bride: "Номин",
      groom: "Тэмүүлэн",
      quote: "Хайр гэдэг бие бие рүүгээ биш, нэг зүг рүү хамтдаа харах явдал юм.",
      message:
        "Бидний хайрын түүх шинэ бүлэгтээ шилжиж буй энэхүү нандин өдрийг хамгийн хайртай хүмүүстэйгээ хамт тэмдэглэхийг хүсэж байна. Та бүхнийг хуримын ёслолдоо хүрэлцэн ирж, баяр баясгалангаа хуваалцахыг хүндэтгэн урьж байна.",
      hosts: "Тэмүүлэн&Номио",
      eventDate: "2027-06-19T17:00:00+08:00",
      venue: {
        name: "Шангри-Ла зочид буудал",
        hall: "Их танхим",
        address: "Сүхбаатар дүүрэг, Олимпын гудамж 19",
        mapsQuery: "Shangri-La Ulaanbaatar",
      },
      schedule: weddingEveningSchedule,
      dressCode: "Цайвар, пастел өнгийн хувцаслалт",
      rsvpDeadline: "2027-06-05",
      monogram: "Н&Т",
      ...designTrack("wedding-1"),
    },
  },
  {
    id: "wedding-midnight",
    categoryId: "wedding",
    name: "Шөнийн од",
    badge: "Шинэ",
    price: 59000,
    theme: {
      bgPrimary: "#0F1B2D",
      bgSecondary: "#16263F",
      textPrimary: "#F4EDE1",
      textSecondary: "#B3BED0",
      accentColor: "#D9B779",
      envelopeColor: "#1E3150",
      waxSealColor: "#C9A45C",
      fontFamily: "sans",
      motif: "khaanKhatanSquare",
      layout: "starlit",
      falling: { kind: "roses", colors: ["#F1DCC0", "#E8C3CC", "#F6EBDD"] },
    },
    sampleData: {
      eyebrow: "Бид гэрлэх гэж байна",
      bride: "Анударь",
      groom: "Билгүүн",
      quote: "Чиний нүдэнд би гэрээ олсон.",
      message:
        "Од түгсэн тэнгэрийн доор бие биеэ олсон бид хоёр насан туршдаа хамт алхахаар шийдлээ. Энэ үдэш таныг бидэнтэй хамт байгаасай гэж чин сэтгэлээсээ хүсэж байна.",
      hosts: "Анударь, Билгүүн",
      eventDate: "2027-08-14T17:00:00+08:00",
      venue: {
        name: "Блю Скай Тауэр",
        hall: "Тэнгэр танхим",
        address: "Сүхбаатар дүүрэг, Энхтайвны өргөн чөлөө 17",
        mapsQuery: "The Blue Sky Hotel and Tower Ulaanbaatar",
      },
      schedule: weddingEveningSchedule,
      dressCode: "Үдшийн албан ёсны хувцаслалт",
      rsvpDeadline: "2027-07-31",
      monogram: "А&Б",
      ...designTrack("wedding-2"),
    },
  },
  {
    id: "wedding-hadag",
    categoryId: "wedding",
    name: "Хадаг цэнхэр",
    badge: "Уламжлалт",
    price: 49000,
    theme: {
      bgPrimary: "#F4F8FC",
      bgSecondary: "#E2ECF7",
      textPrimary: "#12325B",
      textSecondary: "#4A6584",
      accentColor: "#1F5FA8",
      envelopeColor: "#D3E2F2",
      waxSealColor: "#C08A24",
      fontFamily: "serif",
      motif: "khaanKhatan",
      layout: "hadag",
      falling: { kind: "roses", colors: ["#FFFFFF", "#DCE8F7", "#F3E4C8"] },
    },
    sampleData: {
      eyebrow: "Хурим найрын урилга",
      bride: "Сарнай",
      groom: "Өлзийбат",
      quote: "Галын голомт тань мөнхөд бадарч, гэрийн тань хаалга буянаар дүүрэх болтугай.",
      message:
        "Хоёр айлын ураг холбож, шинэ гал голомт бадрааж буй энэ өлзийтэй сайхан өдөр хүндэт зочин таныг хурим найрандаа морилон ирэхийг хүндэтгэн урьж байна.",
      hosts: "Хоёр талын эцэг эх, ах дүүс",
      eventDate: "2027-09-04T12:00:00+08:00",
      venue: {
        name: "Монгол гэр цогцолбор",
        hall: "Их өргөө",
        address: "Хан-Уул дүүрэг, Зайсан",
        mapsQuery: "Зайсан, Хан-Уул дүүрэг, Улаанбаатар",
      },
      schedule: [
        { time: "12:00", title: "Зочдыг угтах", description: "Хадаг барин угтаж, айраг идээгээр дайлна" },
        { time: "12:30", title: "Гал голомт бадраах ёслол", description: "Эцэг эхийн ерөөл, хадаг барих" },
        { time: "13:30", title: "Хүндэтгэлийн зоог", description: "Ууц, уламжлалт идээ, хундага өргөх" },
        { time: "15:00", title: "Үндэсний урлаг", description: "Уртын дуу, морин хуур, бий биелгээ" },
        { time: "16:30", title: "Баяр цэнгэл" },
      ],
      dressCode: "Үндэсний хувцастай ирвэл бид баяртай байх болно",
      rsvpDeadline: "2027-08-20",
      monogram: "С&Ө",
      ...designTrack("wedding-3"),
    },
  },
];

const newYearTemplates: TemplateOf<"new-year">[] = [
  {
    id: "new-year-gold",
    categoryId: "new-year",
    name: "Алтан гала",
    badge: "Эрэлттэй",
    price: 59000,
    theme: {
      bgPrimary: "#0B0B0F",
      bgSecondary: "#17161D",
      textPrimary: "#F7F1E3",
      textSecondary: "#A9A39A",
      accentColor: "#E2B857",
      envelopeColor: "#1C1B24",
      waxSealColor: "#D4A940",
      fontFamily: "display",
      motif: "stars",
      layout: "midnight",
      falling: { kind: "snow", colors: ["#FFFFFF", "#F6E7BE"] },
    },
    sampleData: {
      eyebrow: "Хүндэт урилга",
      organization: "Номин Тех ХХК",
      galaTitle: "Алтан гала үдэшлэг",
      year: 2027,
      message:
        "Хамтдаа туулсан амжилт, бүтээлээр дүүрэн 2026 оныг үдэж, шинэ оны эхэнд итгэл найдвараа нэгтгэх энэхүү онцгой үдэшлэгт таныг хүндэтгэн урьж байна.",
      hosts: "Номин Тех ХХК-ийн удирдлага",
      eventDate: "2026-12-26T18:00:00+08:00",
      venue: {
        name: "Кемпински Хаан Палас",
        hall: "Их танхим",
        address: "Баянзүрх дүүрэг, Энхтайвны өргөн чөлөө, Зүүн 4 зам",
        mapsQuery: "Kempinski Hotel Khan Palace Ulaanbaatar",
      },
      schedule: newYearGalaSchedule,
      dressCode: "Black tie — хар, алтлаг өнгийн албан ёсны хувцаслалт",
      rsvpDeadline: "2026-12-20",
      monogram: "27",
      ...designTrack("new-year-1"),
    },
  },
  {
    id: "new-year-snow",
    categoryId: "new-year",
    name: "Цасан ширхэг",
    badge: "Шинэ",
    price: 49000,
    theme: {
      bgPrimary: "#EEF4FB",
      bgSecondary: "#DCE7F5",
      textPrimary: "#14284B",
      textSecondary: "#51658A",
      accentColor: "#2F6FCB",
      envelopeColor: "#FFFFFF",
      waxSealColor: "#B3263A",
      fontFamily: "sans",
      motif: "dots",
      layout: "editorial",
      falling: { kind: "snow", colors: ["#FFFFFF", "#C2D7F2", "#A3C0E8"] },
    },
    sampleData: {
      eyebrow: "Шинэ оны баярын урилга",
      organization: "Хөх Тэнгэр Финанс ХХК",
      galaTitle: "Цагаан өвлийн бал",
      year: 2027,
      message:
        "Цасан ширхэг бүр өөр байдагтай адил манай хамт олны хүн бүр онцгой. Өнгөрч буй оны дурсамжаа хуваалцаж, шинэ оныг гэрэл гэгээтэй угтах цагаан өвлийн балд хүрэлцэн ирнэ үү.",
      hosts: "Хөх Тэнгэр Финанс ХХК-ийн хамт олон",
      eventDate: "2026-12-25T19:00:00+08:00",
      venue: {
        name: "Улаанбаатар зочид буудал",
        hall: "Хүлээн авалтын танхим",
        address: "Сүхбаатар дүүрэг, Бага тойруу",
        mapsQuery: "Ulaanbaatar Hotel",
      },
      schedule: newYearGalaSchedule.map((item, i) => ({
        ...item,
        time: ["19:00", "19:45", "20:15", "21:00", "21:45", "22:30"][i] ?? item.time,
      })),
      dressCode: "Цагаан, мөнгөлөг өнгийн хувцаслалт",
      rsvpDeadline: "2026-12-18",
      monogram: "ХТ",
      ...designTrack("new-year-2"),
    },
  },
  {
    id: "new-year-emerald",
    categoryId: "new-year",
    name: "Маргад үдэш",
    badge: "Тансаг",
    price: 59000,
    theme: {
      bgPrimary: "#0E2A22",
      bgSecondary: "#143A2F",
      textPrimary: "#F3EEDD",
      textSecondary: "#A8BFB3",
      accentColor: "#D6B25E",
      envelopeColor: "#17402F",
      waxSealColor: "#B8202E",
      fontFamily: "serif",
      motif: "stars",
      layout: "ticket",
      falling: { kind: "snow", colors: ["#FFFFFF", "#F1E6C6"] },
    },
    sampleData: {
      eyebrow: "Хүлээн авалтын урилга",
      organization: "Алтан Говь Групп",
      galaTitle: "Шинэ оны хүлээн авалт",
      year: 2027,
      message:
        "Итгэлцэл, хамтын ажиллагаагаараа өнгөрсөн оныг амжилттай даван туулсан эрхэм хамтрагч, хүндэт харилцагч таныг шинэ оны хүлээн авалтдаа урьж байгаадаа таатай байна.",
      hosts: "Алтан Говь Группийн Гүйцэтгэх захирал",
      eventDate: "2026-12-30T18:30:00+08:00",
      venue: {
        name: "Блю Скай Тауэр",
        hall: "Гранд танхим",
        address: "Сүхбаатар дүүрэг, Энхтайвны өргөн чөлөө 17",
        mapsQuery: "The Blue Sky Hotel and Tower Ulaanbaatar",
      },
      schedule: [
        { time: "18:30", title: "Хүлээн авалт", description: "Угтах ундаа, харилцан танилцах" },
        { time: "19:00", title: "Мэндчилгээ", description: "Гүйцэтгэх захирлын үг" },
        { time: "19:30", title: "Оройн зоог", description: "Шеф тогоочийн тусгай цэс" },
        { time: "20:30", title: "Хамтрагчдад талархал илэрхийлэх" },
        { time: "21:00", title: "Джазын тоглолт" },
      ],
      dressCode: "Албан ёсны хувцаслалт",
      rsvpDeadline: "2026-12-22",
      monogram: "АГ",
      ...designTrack("new-year-3"),
    },
  },
];

const birthdayTemplates: TemplateOf<"birthday">[] = [
  {
    id: "birthday-first",
    categoryId: "birthday",
    name: "Анхны лаа",
    badge: "Эрэлттэй",
    price: 39000,
    theme: {
      bgPrimary: "#FFF6F2",
      bgSecondary: "#FDE6E0",
      textPrimary: "#5A3A3A",
      textSecondary: "#94706B",
      accentColor: "#E36F6F",
      envelopeColor: "#F9D5CE",
      waxSealColor: "#E39B2E",
      fontFamily: "display",
      motif: "confetti",
      layout: "candle",
      falling: { kind: "balloons", colors: ["#F4A3A3", "#F7C873", "#9FD3C7", "#B9B4E8"] },
    },
    sampleData: {
      eyebrow: "Төрсөн өдрийн урилга",
      celebrant: "Хүслэн",
      age: 1,
      celebrationTitle: "Нэг насны ой",
      message:
        "Манай гэр бүлийн гэрэл гэгээ болсон бяцхан Хүслэн маань анхны төрсөн өдрөө угтаж байна. Энэ баяр баясгалант өдрийг хайртай хүмүүстэйгээ хамт тэмдэглэхийг хүсэж байна.",
      hosts: "Аав, ээж нь",
      eventDate: "2027-01-16T12:00:00+08:00",
      venue: {
        name: "Бяцхан Од хүүхдийн төв",
        hall: "Үдэшлэгийн өрөө",
        address: "Хан-Уул дүүрэг, Их Монгол Улсын гудамж",
        mapsQuery: "Их Монгол Улсын гудамж, Хан-Уул дүүрэг, Улаанбаатар",
      },
      schedule: [
        { time: "12:00", title: "Угтан авах", description: "Бяцхан зочдод зориулсан тоглоомын булан" },
        { time: "12:30", title: "Төрсөн өдрийн бялуу", description: "Анхны лаагаа үлээх мөч" },
        { time: "13:00", title: "Үдийн зоог" },
        { time: "14:00", title: "Хүүхдийн шоу", description: "Аниматор, бөмбөлгийн шоу" },
      ],
      dressCode: "Тав тухтай, цайвар өнгийн хувцас",
      rsvpDeadline: "2027-01-09",
      monogram: "1",
      ...designTrack("birthday-1"),
    },
  },
  {
    id: "birthday-neon",
    categoryId: "birthday",
    name: "Неон үдэшлэг",
    badge: "Хөгжилтэй",
    price: 39000,
    theme: {
      bgPrimary: "#140B24",
      bgSecondary: "#22123B",
      textPrimary: "#FBEFFF",
      textSecondary: "#C4B2DB",
      accentColor: "#FF4FA3",
      envelopeColor: "#2C1850",
      waxSealColor: "#FF4FA3",
      fontFamily: "display",
      motif: "confetti",
      layout: "neon",
      falling: { kind: "confetti", colors: ["#FF4FA3", "#4FE3FF", "#FFE14F", "#9B6BFF"] },
    },
    sampleData: {
      eyebrow: "Үдэшлэгт урьж байна",
      celebrant: "Мөнх-Эрдэнэ",
      age: 30,
      celebrationTitle: "30 насны үдэшлэг",
      message:
        "Гучин нас бол шинэ эхлэл! Амьдралын энэ чухал босгыг хамгийн дотны хүмүүстэйгээ хөгжим, бүжиг, инээд хөөрөөр дүүрэн үдэшлэгээр угтахаар шийдлээ. Та бүхнийг заавал ирээсэй гэж хүсэж байна.",
      hosts: "Мөнх-Эрдэнэ",
      eventDate: "2027-02-06T19:00:00+08:00",
      venue: {
        name: "Лофт 22",
        hall: "Дээвэр дээрх танхим",
        address: "Сүхбаатар дүүрэг, Сөүлийн гудамж",
        mapsQuery: "Сөүлийн гудамж, Сүхбаатар дүүрэг, Улаанбаатар",
      },
      schedule: [
        { time: "19:00", title: "Угтлага", description: "Коктейль, фото бүс" },
        { time: "20:00", title: "Оройн зоог" },
        { time: "21:00", title: "Бялуу, хүндэтгэлийн үг" },
        { time: "21:30", title: "DJ үдэшлэг" },
        { time: "23:30", title: "Гэнэтийн бэлэг" },
      ],
      dressCode: "Неон эсвэл гялалзсан хувцаслалт",
      rsvpDeadline: "2027-01-30",
      monogram: "30",
      ...designTrack("birthday-1"),
    },
  },
  {
    id: "birthday-jubilee",
    categoryId: "birthday",
    name: "Алтан ой",
    badge: "Тансаг",
    price: 49000,
    theme: {
      bgPrimary: "#FBF5EC",
      bgSecondary: "#F2E3CD",
      textPrimary: "#4A1E1E",
      textSecondary: "#7E5A4E",
      accentColor: "#9E2B25",
      envelopeColor: "#EEDCC1",
      waxSealColor: "#9E2B25",
      fontFamily: "serif",
      motif: "dots",
      layout: "jubilee",
      falling: { kind: "roses", colors: ["#E8C27A", "#C9564C", "#F2DDB4"] },
    },
    sampleData: {
      eyebrow: "Ойн баярын урилга",
      celebrant: "Цэцэгмаа",
      age: 60,
      celebrationTitle: "Жаран насны ойн баяр",
      message:
        "Насан туршдаа бидэнд хайр халамж, ухаан сургаалаа харамгүй зориулсан хайрт ээж, эмээ Цэцэгмаагийнхаа жаран насны ойн баярыг төрөл садан, ах дүү, найз нөхөдтэйгөө хамт тэмдэглэхийг хүсэж байна.",
      hosts: "Үр хүүхэд, ач зээ нар нь",
      eventDate: "2027-03-13T13:00:00+08:00",
      venue: {
        name: "Алтан Тэвш ресторан",
        hall: "VIP танхим",
        address: "Чингэлтэй дүүрэг, Бага тойруу",
        mapsQuery: "Бага тойруу, Чингэлтэй дүүрэг, Улаанбаатар",
      },
      schedule: [
        { time: "13:00", title: "Зочдыг угтах", description: "Цай, идээ барих" },
        { time: "13:30", title: "Хүндэтгэлийн хэсэг", description: "Үр хүүхдүүдийн мэндчилгээ, ерөөл" },
        { time: "14:00", title: "Хүндэтгэлийн зоог" },
        { time: "15:30", title: "Урлагийн тоглолт", description: "Уртын дуу, морин хуурын тоглолт" },
        { time: "16:30", title: "Дурсамжийн зураг авалт" },
      ],
      dressCode: "Үндэсний хувцастай ирвэл бид баяртай байх болно",
      rsvpDeadline: "2027-03-06",
      monogram: "60",
      ...designTrack("birthday-1"),
    },
  },
];

const haircutTemplates: TemplateOf<"haircut">[] = [
  {
    id: "haircut-ulzii",
    categoryId: "haircut",
    name: "Өлзий хээ",
    badge: "Уламжлалт",
    price: 39000,
    theme: {
      bgPrimary: "#7A1418",
      bgSecondary: "#5E0F12",
      textPrimary: "#FFF3DC",
      textSecondary: "#EEC9A0",
      accentColor: "#E8B44A",
      envelopeColor: "#A51F24",
      waxSealColor: "#E0A93A",
      fontFamily: "serif",
      motif: "ulzii",
      layout: "heritage",
    },
    sampleData: {
      eyebrow: "Сэвлэг үргээх ёслолын урилга",
      childName: "Тэмүүжин",
      childAge: "3 нас",
      father: "Б.Ганзориг",
      mother: "Д.Оюунчимэг",
      blessing:
        "Хурц ухаантай, хүчирхэг биетэй\nХүмүүнлэг сайхан сэтгэлтэй\nХүлэг морь шиг сэргэлэн\nХүн бүхний түшиг болж өсөөрэй!",
      message:
        "Бидний хайрт хүү Тэмүүжингийн гурван насны даахийг үргээх өлзийтэй сайхан өдрийг товлолоо. Хүндэт зочин та бүхнийг хүрэлцэн ирж, бяцхан хүүдээ ерөөл бэлгийн дээжээ өргөхийг урьж байна.",
      hosts: "Гэр бүлийнхэн",
      eventDate: "2027-05-22T11:00:00+08:00",
      venue: {
        name: "Эцэг эхийн гэр",
        address: "Чингэлтэй дүүрэг, Хайлааст, 4-р гудамж 18 тоот",
        mapsQuery: "Хайлааст, Чингэлтэй дүүрэг, Улаанбаатар",
      },
      schedule: haircutSchedule,
      dressCode: "Үндэсний хувцастай ирвэл бид баяртай байх болно",
      rsvpDeadline: "2027-05-15",
      monogram: "Т",
      ...designTrack("sevleg-duu"),
    },
  },
  {
    id: "haircut-pastel",
    categoryId: "haircut",
    name: "Өнгөт бөмбөлөг",
    badge: "Хөгжилтэй",
    price: 39000,
    theme: {
      bgPrimary: "#FFF9EC",
      bgSecondary: "#E7F5F0",
      textPrimary: "#2F3B4C",
      textSecondary: "#667588",
      accentColor: "#E9813A",
      envelopeColor: "#BFE6DA",
      waxSealColor: "#E9813A",
      fontFamily: "display",
      motif: "ulzii",
      layout: "party",
      falling: { kind: "balloons", colors: ["#F5B07A", "#9FD3C7", "#F4A3A3", "#A9C6F0"] },
    },
    sampleData: {
      eyebrow: "Сэвлэг үргээх ёслолын урилга",
      childName: "Анужин",
      childAge: "4 нас",
      father: "Т.Мөнхбат",
      mother: "Г.Нарантуяа",
      blessing: "Нар шиг гэрэлтэй\nЦэцэг шиг өнгөтэй\nСар шиг дөлгөөн\nСайхан охин минь өсөөрэй!",
      message:
        "Бяцхан охин Анужингийн маань дөрвөн насны үсний найр болох гэж байна. Хамгийн хайртай хүмүүсээ цуглуулж, хөгжилтэй, дулаахан өдрийг хамтдаа өнгөрөөхийг хүсэж байна.",
      hosts: "Аав, ээж нь",
      eventDate: "2027-04-24T12:00:00+08:00",
      venue: {
        name: "Бөмбөлөг парти төв",
        hall: "Солонго танхим",
        address: "Хан-Уул дүүрэг, Чингисийн өргөн чөлөө",
        mapsQuery: "Чингисийн өргөн чөлөө, Хан-Уул дүүрэг, Улаанбаатар",
      },
      schedule: haircutSchedule.map((item, i) => ({
        ...item,
        time: ["12:00", "12:30", "13:00", "13:30", "15:00"][i] ?? item.time,
      })),
      dressCode: "Өнгөлөг, тав тухтай хувцас",
      rsvpDeadline: "2027-04-17",
      monogram: "А",
      ...designTrack("sevleg-yruul"),
    },
  },
  {
    id: "haircut-steppe",
    categoryId: "haircut",
    name: "Тал нутгийн тэнгэр",
    badge: "Шинэ",
    price: 49000,
    theme: {
      bgPrimary: "#EAF3FA",
      bgSecondary: "#FBF8F1",
      textPrimary: "#1D3B5A",
      textSecondary: "#5A7590",
      accentColor: "#2E7D5B",
      envelopeColor: "#2B5D8C",
      waxSealColor: "#E3B23C",
      fontFamily: "sans",
      motif: "ulzii",
      layout: "steppe",
    },
    sampleData: {
      eyebrow: "Сэвлэг үргээх ёслолын урилга",
      childName: "Билгүүн",
      childAge: "5 нас",
      father: "Э.Төмөрбаатар",
      mother: "С.Сарангэрэл",
      blessing:
        "Уул шиг өндөр сэтгэлтэй\nУс шиг тунгалаг ухаантай\nТал шиг уудам цээжтэй\nТэнгэр шиг цэлмэг замтай яваарай!",
      message:
        "Хүү Билгүүний маань таван насны сэвлэг үргээх ёслолыг Тэрэлжийн уудам тал нутагт, сэтгэлийн дулаан дунд тэмдэглэх гэж байна. Та бүхэн гэр бүлээрээ хүрэлцэн ирнэ үү.",
      hosts: "Гэр бүлийнхэн",
      eventDate: "2027-06-05T11:00:00+08:00",
      venue: {
        name: "Тал нутаг амралтын газар",
        hall: "Төв өргөө",
        address: "Төв аймаг, Горхи-Тэрэлж",
        mapsQuery: "Gorkhi-Terelj National Park",
      },
      schedule: haircutSchedule,
      dressCode: "Гадаа байх тул дулаан, тав тухтай хувцаслана уу",
      rsvpDeadline: "2027-05-29",
      monogram: "Б",
      ...designTrack("sevleg-duu"),
    },
  },
];

const housewarmingTemplates: TemplateOf<"housewarming">[] = [
  {
    id: "housewarming-keys",
    categoryId: "housewarming",
    name: "Алтан түлхүүр",
    badge: "Тансаг",
    price: 49000,
    theme: {
      bgPrimary: "#10302A",
      bgSecondary: "#0A211C",
      textPrimary: "#F6EEDD",
      textSecondary: "#CBBF9F",
      accentColor: "#D8B46A",
      envelopeColor: "#17423A",
      waxSealColor: "#C9A24E",
      fontFamily: "serif",
      typefaces: { serif: "playfair", sans: "montserrat" },
      motif: "dots",
      layout: "keys",
    },
    sampleData: {
      eyebrow: "Шинэ байрны найрын урилга",
      family: "Ганболдынхон",
      blessing:
        "Шинэ гэр тань дулаан, гэрэлтэй\nГэр бүл тань эрүүл энх, эв найртай\nХаалга тань зочдод үргэлж нээлттэй\nӨлзий хутаг тань нэмэгдэж байх болтугай!",
      message:
        "Олон жил мөрөөдсөн шинэ гэртээ бид орлоо. Энэ баяр баясгаланг хамгийн ойр дотны хүмүүс болох та бүхэнтэйгээ хуваалцаж, шинэ гэрийнхээ анхны найрыг хамтдаа тэмдэглэхийг хүсэж байна.",
      hosts: "Ганболд, Номин нар",
      eventDate: "2027-03-13T18:00:00+08:00",
      venue: {
        name: "Манай шинэ гэр",
        hall: "12 давхар, 48 тоот",
        address: "Хан-Уул дүүрэг, 15-р хороо, 304-р байр",
        mapsQuery: "Хан-Уул дүүрэг, Улаанбаатар",
      },
      schedule: housewarmingSchedule,
      dressCode: "Тав тухтай, гэрийн дулаан хувцас",
      rsvpDeadline: "2027-03-06",
      monogram: "Г",
      ...designTrack("housewarming-1"),
    },
  },
  {
    id: "housewarming-window",
    categoryId: "housewarming",
    name: "Гэрэлт цонх",
    badge: "Шинэ",
    price: 39000,
    theme: {
      bgPrimary: "#FBF4EA",
      bgSecondary: "#F3E4D2",
      textPrimary: "#3A2C27",
      textSecondary: "#7C6A5F",
      accentColor: "#D4683F",
      envelopeColor: "#EBCFB4",
      waxSealColor: "#D4683F",
      fontFamily: "display",
      typefaces: { display: "comfortaa", sans: "nunito", serif: "nunito" },
      motif: "dots",
      layout: "window",
      falling: { kind: "confetti", colors: ["#D4683F", "#F2B35C", "#8FB8A0", "#E89A9A"] },
    },
    sampleData: {
      eyebrow: "Шинэ байрны найр",
      family: "Тэмүүлэн & Сарнай",
      blessing:
        "Цонх бүрээс тань нар тусаж\nЦай тань үргэлж халуун байж\nИнээд хөөр гэрээр тань дүүрч\nАз жаргал тань өдөр бүр нэмэгдээсэй!",
      message:
        "Бид шинэ байртай боллоо! Шинэ гэрийнхээ гэрлийг анх удаа хамтдаа асааж, дулаан яриа, амттай зоогоор нэгэн үдшийг өнгөрөөцгөөе. Та бүхнийг хүрэлцэн ирэхийг урьж байна.",
      hosts: "Тэмүүлэн, Сарнай",
      eventDate: "2027-04-10T18:00:00+08:00",
      venue: {
        name: "Манай шинэ гэр",
        hall: "7 давхар, 42 тоот",
        address: "Баянзүрх дүүрэг, 26-р хороо, 105-р байр",
        mapsQuery: "Баянзүрх дүүрэг, Улаанбаатар",
      },
      schedule: housewarmingSchedule,
      dressCode: "Чөлөөт, тав тухтай хувцас",
      rsvpDeadline: "2027-04-03",
      monogram: "Т&С",
      ...designTrack("housewarming-2"),
    },
  },
  {
    id: "housewarming-hearth",
    categoryId: "housewarming",
    name: "Гал голомт",
    badge: "Уламжлалт",
    price: 39000,
    theme: {
      bgPrimary: "#3A1611",
      bgSecondary: "#280E0A",
      textPrimary: "#FCEBD5",
      textSecondary: "#E0B88E",
      accentColor: "#F0A23B",
      envelopeColor: "#7A2A1C",
      waxSealColor: "#E39A33",
      fontFamily: "serif",
      typefaces: { serif: "lora", sans: "onest" },
      motif: "ulzii",
      layout: "hearth",
    },
    sampleData: {
      eyebrow: "Шинэ гэрийн найрын урилга",
      family: "Батбаярынхан",
      blessing:
        "Гал голомт тань бадран дүрэлзэж\nГэр орон тань буян хишгээр дүүрч\nҮр хүүхэд тань өнөр өтгөн байж\nӨлзий хутаг тань өдрөөс өдөрт нэмэгдэх болтугай!",
      message:
        "Шинэ гэрийнхээ гал голомтыг анх асааж буй өлзийтэй сайхан өдөр хүндэт зочин та бүхнийг урьж байна. Хүрэлцэн ирж, ерөөл бэлгийн дээжээ өргөн, бидний баярыг хуваалцана уу.",
      hosts: "Батбаяр, Оюунчимэг нар",
      eventDate: "2027-05-08T17:00:00+08:00",
      venue: {
        name: "Манай шинэ гэр",
        hall: "9 давхар, 36 тоот",
        address: "Сүхбаатар дүүрэг, 8-р хороо, 21-р байр",
        mapsQuery: "Сүхбаатар дүүрэг, Улаанбаатар",
      },
      schedule: housewarmingSchedule.map((item, i) => ({
        ...item,
        time: ["17:00", "17:30", "18:00", "19:00", "20:30"][i] ?? item.time,
      })),
      dressCode: "Үндэсний хувцастай ирвэл бид баяртай байх болно",
      rsvpDeadline: "2027-05-01",
      monogram: "Б",
      ...designTrack("housewarming-1"),
    },
  },
];

export const templates: readonly InvitationTemplate[] = [
  ...weddingTemplates,
  ...newYearTemplates,
  ...birthdayTemplates,
  ...haircutTemplates,
  ...housewarmingTemplates,
];

/* -------------------------------------------------------------------------- */
/*  Lookups                                                                   */
/* -------------------------------------------------------------------------- */

const templatesById = new Map(templates.map((t) => [t.id, t]));

export const DEFAULT_CATEGORY_ID: CategoryId = "wedding";

export function getTemplatesByCategory(categoryId: CategoryId): InvitationTemplate[] {
  return templates.filter((t) => t.categoryId === categoryId);
}

export function getTemplateById(id: string): InvitationTemplate | undefined {
  return templatesById.get(id);
}

export function getCategoryById(id: CategoryId): EventCategory {
  const category = categories.find((c) => c.id === id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}

export function getDefaultTemplate(categoryId: CategoryId): InvitationTemplate {
  const first = getTemplatesByCategory(categoryId)[0];
  if (!first) throw new Error(`No templates for category: ${categoryId}`);
  return first;
}
