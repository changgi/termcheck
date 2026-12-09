/* 표본 — 스크립트가 만든다(scripts/build_samples.py). 직접 고치지 말 것. */

export const SAMPLE_BUSY_KO = `작품명,저작자,유형,사망연도,공표연도,판본·출처,비고
겨울 편지,김도현,개인,1961,1998,초판 · 판권지,
산길과 강,박서우,개인,1985,2011,개정판 · 판권지,증보 2판
바닷가의 기록,이난영,개인,2019,1992,초판 · 판권지,
마을지 1집,한결마을 편찬위원회,단체명의,,1982,발간사,
민요 채록 음반,한결문화원,음반,,1979,LP · 해설지,
1900년대 사진 12점,미상,사진,,1910,소장 대장,
기행 일기,저자 미상,무명,,1935,필사본 · 소장 대장,
옛 지도 해설,정운,단체명의,,1968,초판 · 판권지,편집위원 공저
번역 시선집,서지훈,개인,1974,2003,재판 · 판권지,
구술 기록 7편,,개인,,,채록 · 동의서,
사진집 『항구』,J. Hartley,사진,1952,1968,원서 · 외국 판권지,영국
교양 강의록,최민,업무상,,1994,기관 발간,
사진 화보,한결출판 편집부,업무상,,2008,초판 · 판권지,촬영자 별도
옛 신문 스크랩,미상,무명,,1929,스크랩 · 소장 대장,
`;

export const SAMPLE_BUSY_EN = `Title,Author,Type,Death year,Published,Edition / source,Note
Winter Letters,Kim Do-hyeon,personal,1961,1998,first edition · colophon,
Mountain Path and River,Park Seo-u,personal,1985,2011,revised edition · colophon,
Notes from the Shore,Yi Nan-yeong,personal,2019,1992,first edition · colophon,
"Village Chronicles, vol. 1",Han-gyeol Village Editorial Board,collective,,1982,foreword,
Folk Song Field Recordings,Han-gyeol Cultural Institute,phonogram,,1979,LP · liner notes,
"Twelve Photographs, 1900s",unknown,photograph,,1910,holding register,
Travel Diary,unknown author,anonymous,,1935,manuscript · holding register,
Commentary on Old Maps,Jeong Un,collective,,1968,first edition · colophon,
Anthology in Translation,Seo Ji-hun,personal,1974,2003,reprint · colophon,
Seven Oral History Recordings,,personal,,,interview · consent form,
"""Harbour"", a photobook",J. Hartley,photograph,1952,1968,original edition · foreign colophon,
General Lecture Notes,Choi Min,work for hire,,1994,institutional publication,
Photo Feature,Han-gyeol Press Editorial,work for hire,,2008,first edition · colophon,
Old Newspaper Clippings,unknown,anonymous,,1929,scrapbook · holding register,
`;

export const SAMPLE_CLEAN_KO = `작품명,저작자,유형,사망연도,공표연도,판본·출처,비고
옛 지도 해설,정운,개인,1908,1896,초판 · 판권지,
봄의 노래,김소한,개인,1945,1938,초판 · 판권지,
마을지 1집,한결마을 편찬위원회,단체명의,,1958,발간사,
사진 12점,이정호,사진,1931,1910,원판 · 소장 대장,
기행 일기,박문수,개인,1936,1924,필사본 · 소장 대장,
항구 사진,이정호,사진,1931,1924,원판 · 소장 대장,
민요 채록 음반,한결문화원,음반,,1950,LP · 해설지,
옛 신문 스크랩,한결자료실,단체명의,,1929,스크랩 · 소장 대장,
번역 시선집,서지훈,개인,1938,1930,초판 · 판권지,
강의록,최민,업무상,,1949,기관 발간,
`;

export const SAMPLE_CLEAN_EN = `Title,Author,Type,Death year,Published,Edition / source,Note
Commentary on Old Maps,Jeong Un,personal,1908,1896,first edition · colophon,
Song of Spring,Kim So-han,personal,1945,1938,first edition · colophon,
"Village Chronicles, vol. 1",Han-gyeol Village Editorial Board,collective,,1958,foreword,
Twelve Photographs,Yi Jeong-ho,photograph,1931,1910,original plate · holding register,
Travel Diary,Park Mun-su,personal,1936,1924,manuscript · holding register,
Harbour Photograph,Yi Jeong-ho,photograph,1931,1924,original plate · holding register,
Folk Song Field Recordings,Han-gyeol Cultural Institute,phonogram,,1950,LP · liner notes,
Old Newspaper Clippings,Han-gyeol Reading Room,collective,,1929,scrapbook · holding register,
Anthology in Translation,Seo Ji-hun,personal,1938,1930,first edition · colophon,
Lecture Notes,Choi Min,work for hire,,1949,institutional publication,
`;


export function sample(kind, lang = "ko") {
  const k = String(kind || "busy");
  const en = lang === "en";
  if (k === "clean") return en ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return en ? SAMPLE_BUSY_EN : SAMPLE_BUSY_KO;
}

export const SAMPLES = { busy: SAMPLE_BUSY_KO, clean: SAMPLE_CLEAN_KO };
