"""Questions: searchable answers with stable links to each topic."""
AKNEW.add('questions')

def _xqa_answer(question, answer):
    if 'package' in question.lower() and 'No.' in answer[:4]:
        answer = 'No. There are no packages. We build what your audit calls for and nothing else.'
    return f'<details class="ak-fq"><summary>{question}<i aria-hidden="true"></i></summary><p>{answer}</p></details>'

_XQA_TOPIC_LINKS = ''.join(f'<li><a href="#q-{idx}">{title.rstrip(".")}</a></li>'
                           for idx, (title, _) in enumerate(QGROUPS, 1))
_XQA_TOPICS = ''.join(f'<article id="q-{idx}"><h2>{title}</h2>'
                      + ''.join(_xqa_answer(question, answer) for question, answer in questions) + '</article>'
                      for idx, (title, questions) in enumerate(QGROUPS, 1))

QUESTIONS = (f'''<section class="xqa-hero"><div class="w">
    <a class="hm-p" href="/free-audit">Questions<i></i></a><h1>Straight answers.</h1>
    <p>Find out what happens on the audit, how we build and what you keep.</p>
    <label for="xqa-search" hidden>Search questions</label>
    <input id="xqa-search" type="search" placeholder="Try “audit” or “data”" hidden>
    </div></section>'''
    + f'''<section class="xqa-index"><div class="w">
    <nav class="xqa-topics" aria-label="Question topics"><h2>Topics</h2><ul>{_XQA_TOPIC_LINKS}</ul></nav>
    <div class="xqa-answers"><p class="xqa-status" role="status" hidden></p>{_XQA_TOPICS}</div>
    </div></section>'''
    + '''<section class="xqa-contact"><div class="w"><p class="xcx-se">Have a question about your business?</p>
    <a class="btn q" href="/contact">Talk to Sam</a></div></section>'''
    + '''<script>(() => {
        const input = document.querySelector('#xqa-search');
        const topics = [...document.querySelectorAll('.xqa-answers article')];
        const links = [...document.querySelectorAll('.xqa-topics li')];
        const status = document.querySelector('.xqa-status');
        input.hidden = false;
        input.labels[0].hidden = false;
        function filterAnswers() {
            const query = input.value.trim().toLowerCase();
            let matches = 0;
            topics.forEach((topic, index) => {
                let shown = 0;
                topic.querySelectorAll('details').forEach(answer => {
                    const match = answer.textContent.toLowerCase().includes(query);
                    answer.hidden = !match;
                    if (match) shown++;
                });
                topic.hidden = shown === 0;
                links[index].hidden = shown === 0;
                matches += shown;
            });
            status.hidden = !query;
            status.textContent = matches ? matches + (matches === 1 ? ' matching question' : ' matching questions') : 'No matching questions.';
        }
        input.addEventListener('input', filterAnswers);
        filterAnswers();
    })();</script>'''
    + CL + ak_js())
