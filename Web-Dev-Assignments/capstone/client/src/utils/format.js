export const formatSalaryRange = (min, max) => {
  const formatINR = (val) => {
    if (!val) return '';
    if (val >= 100000) return `₹${(val / 100000).toFixed(1).replace(/\.0$/, '')} LPA`;
    return `₹${val.toLocaleString('en-IN')}`;
  };
  if (!min && !max) return 'Not Disclosed';
  if (min && max) return `${formatINR(min)} – ${formatINR(max)}`;
  return min ? `From ${formatINR(min)}` : `Up to ${formatINR(max)}`;
};

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'Applied':
      return 'badge-neutral';
    case 'Under Review':
      return 'badge-info';
    case 'Shortlisted':
      return 'badge-primary';
    case 'Interview Scheduled':
      return 'badge-warning';
    case 'Hired':
      return 'badge-success';
    case 'Rejected':
      return 'badge-danger';
    default:
      return 'badge-neutral';
  }
};

export const computeClientMatchScore = (seekerSkills = [], jobSkills = []) => {
  if (!jobSkills.length || !seekerSkills.length) return null;
  const set = new Set(seekerSkills.map((s) => s.toLowerCase().trim()));
  const matched = jobSkills.filter((s) => set.has(s.toLowerCase().trim()));
  return Math.round((matched.length / jobSkills.length) * 100);
};
