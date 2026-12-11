# content/ — 데이터 원본

## About 데이터 (content/*.ts)

About 페이지 데이터(`types.ts`, `profile.ts`, `experience.ts`, `projects.ts`, `credentials.ts`)를 고치거나
About 화면 문구를 바꾸기 전에 **`docs/about-content-rules.md`를 먼저 읽고 따른다**(근거 문서, 지표, 금지 표현, 검증 grep).
`docs/`는 gitignore된 로컬 전용 폴더다. 파일이 없으면 문구를 새로 만들지 말고 사용자에게 묻는다.

## 블로그 글 (content/blog)

`content/blog`는 Obsidian 볼트이고 글 하나가 `<slug>.md` 파일 하나다. 작성 규칙은 빌드가 검증한다.

- frontmatter: `title`·`date`(YYYY-MM-DD)·`category`(`개발|회고|노트`) 필수, `subtitle`·`tags`·`draft` 선택.
- 태그는 Obsidian 규칙을 따른다(공백·`#`·숫자만 금지). 띄어 쓰려면 밑줄(`읽은_글`), 화면에는 공백으로 보인다.
- 이미지는 `assets/`에 두고 `assets/<file>`로 참조한다. 위키링크(`[[ ]]`) 금지.
- frontmatter를 sed 같은 줄 치환으로 고칠 때는 `tags:` 같은 키 줄로 범위를 한정한다(본문 소제목까지 바뀐 적이 있다).
- 렌더링·로더 구현 규칙은 `app/blog/CLAUDE.md`.
