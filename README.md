
### Patient education review

The questions and source links at `/education` are public. For the local clinical review,
start the site with `EDUCATION_REVIEW_PREVIEW=1 python -m uvicorn app.main:app --host 127.0.0.1 --no-proxy-headers`
and open the library on that computer. The twenty drafts are stored in
`app/content/patient_education.json`. After the named clinician approves an article,
set its `review` to an object with `reviewer` (name and credentials) and `date` (YYYY-MM-DD)
and deploy the approved change. Reset `review` to null for substantive edits pending review.
