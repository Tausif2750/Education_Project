import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { jsPDF } from 'jspdf'
import {
  Download,
  Eye,
  FileText,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Modal from '../ui/Modal'
import AcademicTable from './AcademicTable'
import {
  initialAssignments,
  initialAttendance,
  initialMarks,
  initialNotes,
} from '../../data/academicModules'
import { usePersistentData } from '../../hooks/usePersistentData'

function downloadPdf(note) {
  const pdf = new jsPDF()
  pdf.setFontSize(20)
  pdf.text(note.title.replace('.pdf', ''), 20, 24)
  pdf.setFontSize(11)
  pdf.text(`EduManage sample course note`, 20, 38)
  pdf.text(`Course: ${note.course}`, 20, 48)
  pdf.text(`Prepared by: ${note.uploadedBy}`, 20, 58)
  pdf.text('This demonstration PDF is generated locally in the EduManage frontend.', 20, 72)
  pdf.save(note.title)
  toast.success('PDF note downloaded.')
}

function AcademicModulesPage({ role }) {
  const location = useLocation()
  const segment = location.pathname.split('/').filter(Boolean).pop()
  const moduleName = ['notes', 'assignments', 'attendance', 'marks'].includes(segment)
    ? segment
    : 'notes'

  const roleKey = role.toLowerCase()
  const [notes, setNotes] = usePersistentData(`edumanage-${roleKey}-notes`, initialNotes)
  const [assignments, setAssignments] = usePersistentData(`edumanage-${roleKey}-assignments`, initialAssignments)
  const [attendance, setAttendance] = usePersistentData(`edumanage-${roleKey}-attendance`, initialAttendance)
  const [marks] = usePersistentData(`edumanage-${roleKey}-marks`, initialMarks)
  const [noteModal, setNoteModal] = useState(false)
  const [assignmentModal, setAssignmentModal] = useState(false)
  const [evaluationModal, setEvaluationModal] = useState(null)
  const [submissionModal, setSubmissionModal] = useState(null)

  const uploadNote = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const file = data.get('file')
    setNotes((current) => [
      ...current,
      {
        id: Date.now(),
        title: file?.name || data.get('title') || 'Course Notes.pdf',
        course: data.get('course'),
        uploadedBy: 'Demo Teacher',
        date: new Date().toISOString().slice(0, 10),
        size: file?.size ? `${Math.max(1, Math.round(file.size / 1024))} KB` : '1 MB',
      },
    ])
    setNoteModal(false)
    toast.success('PDF note uploaded successfully.')
  }

  const createAssignment = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setAssignments((current) => [
      ...current,
      {
        id: Date.now(),
        title: data.get('title'),
        course: data.get('course'),
        due: data.get('due'),
        submissions: 0,
        status: 'Open',
        marks: null,
      },
    ])
    setAssignmentModal(false)
    toast.success('Assignment created successfully.')
  }

  const submitAssignment = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setAssignments((current) =>
      current.map((assignment) =>
        assignment.id === submissionModal.id
          ? { ...assignment, status: 'Submitted', submittedFile: data.get('file')?.name || 'submission.pdf', submissions: assignment.submissions + 1 }
          : assignment,
      ),
    )
    setSubmissionModal(null)
    toast.success('Assignment submitted successfully.')
  }

  const evaluateAssignment = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setAssignments((current) =>
      current.map((assignment) =>
        assignment.id === evaluationModal.id
          ? { ...assignment, marks: Number(data.get('marks')), status: 'Evaluated' }
          : assignment,
      ),
    )
    setEvaluationModal(null)
    toast.success('Marks saved successfully.')
  }

  const markAttendance = (studentId, status) => {
    setAttendance((current) =>
      current.map((record) => {
        if (record.id !== studentId) return record
        const present = status === 'Present' ? record.present + 1 : record.present
        const absent = status === 'Absent' ? record.absent + 1 : record.absent
        const late = status === 'Late' ? record.late + 1 : record.late
        const total = present + absent + late
        return { ...record, present, absent, late, percentage: total ? Math.round((present / total) * 100) : 0 }
      }),
    )
    toast.success(`Attendance marked ${status.toLowerCase()}.`)
  }

  const notesView = (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-brand-600">Course resources</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-950">Notes</h1>
        </div>
        {role === 'Teacher' && (
          <Button onClick={() => setNoteModal(true)}>
            <Upload size={17} /> Upload PDF
          </Button>
        )}
      </div>
      <AcademicTable
        caption="Course notes"
        columns={['Note', 'Course', 'Uploaded by', 'Date', 'Size', 'Actions']}
        rows={notes}
        renderRow={(note) => (
          <tr key={note.id}>
            <td className="font-bold text-slate-900"><span className="flex items-center gap-2"><FileText size={17} className="text-red-500" />{note.title}</span></td>
            <td>{note.course}</td>
            <td>{note.uploadedBy}</td>
            <td>{note.date}</td>
            <td>{note.size}</td>
            <td>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => downloadPdf(note)} aria-label={`Download ${note.title}`}>
                  <Download size={16} />
                </Button>
                {role === 'Admin' && (
                  <Button variant="ghost" size="sm" onClick={() => toast(`Viewing ${note.title}`)} aria-label={`View ${note.title}`}>
                    <Eye size={16} />
                  </Button>
                )}
                {role === 'Teacher' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setNotes((current) => current.filter((item) => item.id !== note.id))
                      toast.success('Note deleted.')
                    }}
                    aria-label={`Delete ${note.title}`}
                  >
                    <Trash2 size={16} className="text-red-500" />
                  </Button>
                )}
              </div>
            </td>
          </tr>
        )}
      />
    </div>
  )

  const assignmentsView = (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-brand-600">Course work</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-950">Assignments</h1>
        </div>
        {role === 'Teacher' && (
          <Button onClick={() => setAssignmentModal(true)}>
            <Plus size={17} /> Create assignment
          </Button>
        )}
      </div>
      <AcademicTable
        caption="Assignments"
        columns={['Assignment', 'Course', 'Due date', role === 'Student' ? 'Status' : 'Submissions', 'Actions']}
        rows={assignments}
        renderRow={(assignment) => (
          <tr key={assignment.id}>
            <td className="font-bold text-slate-900">{assignment.title}</td>
            <td>{assignment.course}</td>
            <td>{assignment.due}</td>
            {role === 'Student' ? (
              <td><Badge variant={assignment.status === 'Submitted' || assignment.status === 'Evaluated' ? 'success' : 'warning'}>{assignment.status}</Badge></td>
            ) : (
              <td>{assignment.submissions}</td>
            )}
            <td>
              {role === 'Student' && (
                <Button variant={assignment.status === 'Submitted' ? 'secondary' : 'outline'} size="sm" onClick={() => setSubmissionModal(assignment)}>
                  {assignment.status === 'Submitted' ? 'View submission' : 'Submit'}
                </Button>
              )}
              {role === 'Teacher' && (
                <Button variant="outline" size="sm" onClick={() => setEvaluationModal(assignment)}>Evaluate</Button>
              )}
              {role === 'Admin' && <Button variant="outline" size="sm" onClick={() => toast(`Viewing submissions for ${assignment.title}`)}>View submissions</Button>}
            </td>
          </tr>
        )}
      />
      {role === 'Student' && marks.length > 0 && (
        <Card>
          <h2 className="text-lg font-bold text-slate-900">My marks</h2>
          <div className="mt-4">
            <AcademicTable
              caption="Student marks"
              columns={['Assignment', 'Course', 'Marks', 'Grade']}
              rows={marks}
              renderRow={(mark) => (
                <tr key={mark.id}>
                  <td className="font-bold text-slate-900">{mark.assignment}</td>
                  <td>{mark.course}</td>
                  <td>{mark.marks}/{mark.total}</td>
                  <td><Badge variant="success">{mark.grade}</Badge></td>
                </tr>
              )}
            />
          </div>
        </Card>
      )}
    </div>
  )

  const attendanceView = (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-bold text-brand-600">Attendance records</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-950">Attendance</h1>
      </div>
      <AcademicTable
        caption="Attendance records"
        columns={role === 'Teacher' ? ['Student', 'Course', 'Present', 'Absent', 'Late', 'Percentage', 'Mark today'] : ['Student', 'Course', 'Present', 'Absent', 'Late', 'Percentage', 'Status']}
        rows={attendance}
        renderRow={(record) => (
          <tr key={record.id}>
            <td className="font-bold text-slate-900">{record.student}</td>
            <td>{record.course}</td>
            <td>{record.present}</td>
            <td>{record.absent}</td>
            <td>{record.late}</td>
            <td><Badge variant={record.percentage >= 85 ? 'success' : record.percentage >= 75 ? 'warning' : 'danger'}>{record.percentage}%</Badge></td>
            {role === 'Teacher' ? (
              <td>
                <select
                  className="control max-w-32"
                  defaultValue=""
                  onChange={(event) => event.target.value && markAttendance(record.id, event.target.value)}
                >
                  <option value="" disabled>Mark</option>
                  <option>Present</option>
                  <option>Absent</option>
                  <option>Late</option>
                </select>
              </td>
            ) : (
              <td><Badge variant={record.percentage >= 85 ? 'success' : 'warning'}>{record.percentage >= 85 ? 'Good' : 'Monitor'}</Badge></td>
            )}
          </tr>
        )}
      />
    </div>
  )

  const content = moduleName === 'attendance'
    ? attendanceView
    : moduleName === 'assignments' || moduleName === 'marks'
      ? assignmentsView
      : notesView

  return (
    <div className="-mx-4 -my-10 sm:-mx-6 lg:-mx-8">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {content}
      </div>

      <Modal open={noteModal} onClose={() => setNoteModal(false)} title="Upload course notes">
        <form onSubmit={uploadNote} className="space-y-4">
          <div>
            <label className="text-sm font-bold text-slate-700">Course</label>
            <select name="course" className="control mt-1" required>
              <option>Complete Web Development Bootcamp</option>
              <option>UI/UX Design Masterclass</option>
              <option>Python for Data Science</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">PDF file</label>
            <input name="file" type="file" accept=".pdf" required className="control mt-1" />
          </div>
          <Button type="submit" className="w-full">Upload PDF</Button>
        </form>
      </Modal>

      <Modal open={assignmentModal} onClose={() => setAssignmentModal(false)} title="Create assignment">
        <form onSubmit={createAssignment} className="space-y-4">
          <div>
            <label className="text-sm font-bold text-slate-700">Assignment title</label>
            <input name="title" required className="control mt-1" />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Course</label>
            <select name="course" className="control mt-1" required>
              <option>Complete Web Development Bootcamp</option>
              <option>UI/UX Design Masterclass</option>
              <option>Python for Data Science</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700">Due date</label>
            <input name="due" type="date" required className="control mt-1" />
          </div>
          <Button type="submit" className="w-full">Create assignment</Button>
        </form>
      </Modal>

      <Modal open={Boolean(submissionModal)} onClose={() => setSubmissionModal(null)} title="Assignment submission">
        {submissionModal?.status === 'Submitted' ? (
          <Card className="text-sm text-slate-600">
            <p className="font-bold text-slate-900">{submissionModal.submittedFile}</p>
            <p className="mt-2">Your submission is ready for teacher evaluation.</p>
          </Card>
        ) : (
          <form onSubmit={submitAssignment} className="space-y-4">
            <p className="text-sm text-slate-600">{submissionModal?.title}</p>
            <input name="file" type="file" accept=".pdf,.zip,.doc,.docx" required className="control" />
            <Button type="submit" className="w-full">Submit assignment</Button>
          </form>
        )}
      </Modal>

      <Modal open={Boolean(evaluationModal)} onClose={() => setEvaluationModal(null)} title="Evaluate assignment">
        <form onSubmit={evaluateAssignment} className="space-y-4">
          <p className="text-sm text-slate-600">{evaluationModal?.title}</p>
          <div>
            <label className="text-sm font-bold text-slate-700">Marks out of 100</label>
            <input name="marks" type="number" min="0" max="100" required defaultValue={evaluationModal?.marks || ''} className="control mt-1" />
          </div>
          <Button type="submit" className="w-full">Save marks</Button>
        </form>
      </Modal>
    </div>
  )
}

export default AcademicModulesPage
