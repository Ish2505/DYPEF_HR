export const HR_EMAIL = 'hr@dypatilef.com'

const DEFAULT_ENDPOINT = `https://formsubmit.co/ajax/${HR_EMAIL}`

/**
 * Submits form payloads to the configured HR email endpoint (defaults to FormSubmit AJAX
 * targeting hr@dypatilef.com, or VITE_HR_FORM_ENDPOINT if provided in .env).
 */
export async function submitToHR({ subject, fields, file = null }) {
  const endpoint = import.meta.env.VITE_HR_FORM_ENDPOINT || DEFAULT_ENDPOINT

  const formData = new FormData()
  formData.append('_subject', subject)
  formData.append('_template', 'table')
  formData.append('_captcha', 'false')

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, String(value))
    }
  })

  if (file) {
    formData.append('attachment', file)
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
    },
    body: formData,
  })

  if (!response.ok) {
    throw new Error(`Submission failed with status ${response.status}`)
  }

  const result = await response.json().catch(() => ({}))
  if (result.success === false || result.success === 'false') {
    throw new Error(result.message || 'Email delivery service rejected the submission.')
  }

  return result
}

export function buildMailtoFallback(subject, fields) {
  const lines = Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}: ${v}`)
  return `mailto:${HR_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    lines.join('\n')
  )}`
}
