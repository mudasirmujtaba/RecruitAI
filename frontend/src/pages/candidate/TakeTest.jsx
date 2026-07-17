import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../api'
import { ErrorNote, Spinner } from '../../components/ui'

export default function TakeTest() {
  const { applicationId } = useParams()
  const [assessment, setAssessment] = useState(null)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.get(`/assessment/${applicationId}`).then((r) => setAssessment(r.data)).catch(setError)
  }, [applicationId])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { data } = await api.post(`/assessment/${applicationId}`, { answers })
      setResult(data)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  if (result) {
    return (
      <div className="narrow">
        <div className="card result-card">
          <span className="result-check" aria-hidden="true">✓</span>
          <h1>Assessment submitted</h1>
          <p className="muted">
            Your {result.answered} answer{result.answered === 1 ? '' : 's'} have been recorded.
            The hiring team will review your results and update your application status.
          </p>
          <Link className="btn btn-primary" to="/my-applications">
            Back to my applications
          </Link>
        </div>
      </div>
    )
  }

  if (error && !assessment) return <ErrorNote error={error} />
  if (!assessment) return <Spinner />

  const allAnswered = assessment.questions.every((q) => answers[q.id])

  return (
    <div className="narrow">
      <div className="page-head">
        <h1>{assessment.title}</h1>
      </div>
      <p className="muted">
        {assessment.questions.length} questions · one attempt only · answer everything before submitting.
      </p>
      <form onSubmit={submit} className="stack">
        <ErrorNote error={error} />
        {assessment.questions.map((q, i) => (
          <div className="card" key={q.id}>
            <h3>
              {i + 1}. {q.question}
            </h3>
            {['a', 'b', 'c', 'd'].map((opt) => (
              <label className={`option ${answers[q.id] === opt ? 'option-selected' : ''}`} key={opt}>
                <input
                  type="radio"
                  name={`q-${q.id}`}
                  checked={answers[q.id] === opt}
                  onChange={() => setAnswers({ ...answers, [q.id]: opt })}
                />
                <span className="option-key">{opt.toUpperCase()}</span> {q[`option_${opt}`]}
              </label>
            ))}
          </div>
        ))}
        <button className="btn btn-primary" disabled={!allAnswered || busy}>
          {busy ? 'Submitting…' : allAnswered ? 'Submit answers' : 'Answer all questions to submit'}
        </button>
      </form>
    </div>
  )
}
