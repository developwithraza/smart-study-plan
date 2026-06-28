const colors = {
  Math:    'bg-blue-100 text-blue-700',
  Physics: 'bg-purple-100 text-purple-700',
  Biology: 'bg-green-100 text-green-700',
  English: 'bg-yellow-100 text-yellow-700',
  Hindi:   'bg-orange-100 text-orange-700',
  Urdu:    'bg-pink-100 text-pink-700',
  Break:   'bg-gray-100 text-gray-500',
}

export default function SubjectBadge({ subject, className = '' }) {
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${colors[subject] || 'bg-gray-100 text-gray-600'} ${className}`}>
      {subject}
    </span>
  )
}
