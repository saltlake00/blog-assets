# 디오라마 전시관

three.js로 만든 작은 3D 디오라마 13점과 「북촌 콘타 모형」을 모은 저장소입니다. GitHub Pages로 바로 봅니다.

- 첫 화면 `index.html`은 두 구역입니다. **실데이터 디오라마**(공공데이터 API 등 실제 자료로 움직이는 것, 목록 항목에 `sec: 'live'`)와 **미니어처 디오라마**(지어낸 장면, 실제 지형·건물로 모양만 잡은 것 포함).
- 썸네일을 누르면 위 칸에 모형이 뜹니다. 주소 끝에 `#golmok`처럼 폴더 이름을 붙이면 그 모형으로 시작합니다.
- 모형마다 `<폴더>/index.html` 한 파일입니다. three.js r128(cdnjs)과 OrbitControls(jsDelivr)를 씁니다. `dosi/data/`에는 도시 건물 자료가, `bukchon/scene.json`에는 북촌 자료가 있습니다.
- 실제 지형은 AWS Terrain Tiles(SRTM 외), 도시·북촌 건물과 길, 물은 Overture Maps 자료입니다. © OpenStreetMap 기여자, ODbL. `sinhang/`(부산항 신항 디지털 트윈)은 해안선·숲·길·건물을 Overture Maps에서, 산 높이를 AWS Terrain Tiles에서 받고, 터미널 이름과 공개 제원을 얹었습니다. 실시간 AIS·선석배정 자료는 인증키가 필요해 쓰지 않았고, 선박 입출항·크레인·트랙터·컨테이너 위치는 시드가 고정된 모의 규칙(안벽크레인 시간당 28회 등)으로 움직입니다. 나머지 장면은 지어낸 동네입니다.

2026년 12월 18일 Claude(Opus 5.5)와 함께 만들었습니다.
