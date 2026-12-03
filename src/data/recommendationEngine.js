
const PRIORITY_ORDER = {
  High: 0,
  Medium: 1,
  Low: 2,
};

function validNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function getAverage(items, field) {
  const values = items
    .map((item) => validNumber(item?.[field]))
    .filter((value) => value !== null && value >= 0 && value <= 100);

  if (!values.length) return null;

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function addRecommendation(list, recommendation) {
  list.push(recommendation);
}

export function getPersonalizedRecommendations({
  tasks = [],
  subjects = [],
  studySessions = [],
  careerApplications = [],
  scholarships = [],
  resume = null,
} = {}) {
  const recommendations = [];

  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const safeSubjects = Array.isArray(subjects) ? subjects : [];
  const safeSessions = Array.isArray(studySessions) ? studySessions : [];
  const safeApplications = Array.isArray(careerApplications)
    ? careerApplications
    : [];
  const safeScholarships = Array.isArray(scholarships)
    ? scholarships
    : [];

  // 1. TASK ANALYSIS
  const pendingTasks = safeTasks.filter(
    (task) => task && task.completed !== true
  );

  const highPriorityTasks = pendingTasks.filter(
    (task) => String(task.priority || "").toLowerCase() === "high"
  );

  if (highPriorityTasks.length > 0) {
    const firstTask = highPriorityTasks[0];

    addRecommendation(recommendations, {
      id: "high-priority-tasks",
      category: "Academics",
      title: "Complete your high-priority tasks",
      description: `You have ${highPriorityTasks.length} unfinished high-priority task(s). Start with "${firstTask.title || "your highest-priority task"}".`,
      reason: "Your dashboard marks this work as high priority.",
      action: "Review your tasks",
      priority: "High",
      route: "/",
    });
  } else if (pendingTasks.length > 0) {
    addRecommendation(recommendations, {
      id: "pending-tasks",
      category: "Academics",
      title: "Make progress on pending tasks",
      description: `You have ${pendingTasks.length} task(s) waiting to be completed.`,
      reason: "Completing pending tasks will help you stay organised.",
      action: "Review your tasks",
      priority: "Medium",
      route: "/",
    });
  }

  // 2. SUBJECT PERFORMANCE
  const averageMarks = getAverage(safeSubjects, "marks");
  const averageAttendance = getAverage(safeSubjects, "attendance");

  const lowMarkSubjects = safeSubjects.filter((subject) => {
    const marks = validNumber(subject.marks);
    return marks !== null && marks < 60;
  });

  const lowAttendanceSubjects = safeSubjects.filter((subject) => {
    const attendance = validNumber(subject.attendance);
    return attendance !== null && attendance < 75;
  });

  lowMarkSubjects.forEach((subject) => {
    addRecommendation(recommendations, {
      id: `marks-${subject.id}`,
      category: "Academics",
      title: `Improve your ${subject.name} performance`,
      description: `Your current marks in ${subject.name} are ${subject.marks}%. Focus on revision, practice questions and difficult topics.`,
      reason: "Your recorded marks are below 60%.",
      action: "Open academics",
      priority: Number(subject.marks) < 40 ? "High" : "Medium",
      route: "/academics",
    });
  });

  lowAttendanceSubjects.forEach((subject) => {
    addRecommendation(recommendations, {
      id: `attendance-${subject.id}`,
      category: "Academics",
      title: `Improve ${subject.name} attendance`,
      description: `Your attendance is ${subject.attendance}%. Attend upcoming classes regularly to improve it.`,
      reason: "Your attendance is below the 75% target.",
      action: "View academics",
      priority: Number(subject.attendance) < 60 ? "High" : "Medium",
      route: "/academics",
    });
  });

  if (
    safeSubjects.length > 0 &&
    averageMarks !== null &&
    averageAttendance !== null &&
    lowMarkSubjects.length === 0 &&
    lowAttendanceSubjects.length === 0
  ) {
    addRecommendation(recommendations, {
      id: "maintain-academic-progress",
      category: "Academics",
      title: "Maintain your academic progress",
      description: `Your average marks are ${averageMarks.toFixed(1)}% and average attendance is ${averageAttendance.toFixed(1)}%. Keep following your study routine.`,
      reason: "Your recorded marks and attendance meet the current recommendation targets.",
      action: "View academics",
      priority: "Low",
      route: "/academics",
    });
  }

  if (safeSubjects.length === 0) {
    addRecommendation(recommendations, {
      id: "add-academic-subjects",
      category: "Academics",
      title: "Complete your academic profile",
      description: "Add your subjects, marks, attendance and credits to receive academic recommendations.",
      reason: "No academic subjects were found in your records.",
      action: "Add subjects",
      priority: "Medium",
      route: "/academics",
    });
  }

  // 3. STUDY PLANNER
  const unfinishedSessions = safeSessions.filter(
    (session) => session && session.completed !== true
  );

  const completedSessions = safeSessions.filter(
    (session) => session && session.completed === true
  );

  if (unfinishedSessions.length > 0) {
    const nextSession = unfinishedSessions[0];
    const subject = nextSession.subject || "your selected subject";
    const topic = nextSession.topic || "your planned topic";

    addRecommendation(recommendations, {
      id: "study-session",
      category: "Study",
      title: `Continue studying ${subject}`,
      description: `You have an unfinished study session for ${topic}. Complete it and update your study progress.`,
      reason: `${unfinishedSessions.length} study session(s) are not marked complete.`,
      action: "Open study planner",
      priority: "High",
      route: "/study-planner",
    });
  } else if (safeSessions.length === 0) {
    addRecommendation(recommendations, {
      id: "start-studying",
      category: "Study",
      title: "Create your first study session",
      description: "Plan a focused study session for one of your subjects and start building a consistent routine.",
      reason: "Your study planner has no recorded sessions.",
      action: "Create study plan",
      priority: "Medium",
      route: "/study-planner",
    });
  } else {
    addRecommendation(recommendations, {
      id: "study-progress",
      category: "Study",
      title: "Keep your study routine consistent",
      description: `You have completed ${completedSessions.length} study session(s). Continue planning and completing focused sessions.`,
      reason: "Your recorded study sessions are all marked complete.",
      action: "View study planner",
      priority: "Low",
      route: "/study-planner",
    });
  }

  // 4. CAREER APPLICATIONS
  const savedApplications = safeApplications.filter(
    (item) => item.status === "Saved"
  );

  const appliedApplications = safeApplications.filter(
    (item) => item.status === "Applied"
  );

  const interviewApplications = safeApplications.filter(
    (item) => item.status === "Interview"
  );

  const rejectedApplications = safeApplications.filter(
    (item) => item.status === "Rejected"
  );

  if (interviewApplications.length > 0) {
    addRecommendation(recommendations, {
      id: "career-interviews",
      category: "Career",
      title: "Prepare for your upcoming interviews",
      description: `You have ${interviewApplications.length} application(s) marked for interview. Practise technical questions and prepare to discuss your projects.`,
      reason: "Your career tracker contains applications in the Interview stage.",
      action: "View career tracker",
      priority: "High",
      route: "/career",
    });
  }

  if (savedApplications.length > 0) {
    addRecommendation(recommendations, {
      id: "career-applications",
      category: "Career",
      title: "Take action on saved opportunities",
      description: `You have ${savedApplications.length} saved job or internship opportunity/opportunities. Review their requirements and apply where suitable.`,
      reason: "These opportunities are still marked as Saved.",
      action: "Review opportunities",
      priority: "Medium",
      route: "/career",
    });
  }

  if (appliedApplications.length > 0) {
    addRecommendation(recommendations, {
      id: "career-follow-up",
      category: "Career",
      title: "Track your submitted applications",
      description: `You have ${appliedApplications.length} application(s) marked as Applied. Monitor their progress and prepare for possible next stages.`,
      reason: "Your career tracker shows submitted applications.",
      action: "Track applications",
      priority: "Low",
      route: "/career",
    });
  }

  if (rejectedApplications.length >= 2) {
    addRecommendation(recommendations, {
      id: "career-resume-review",
      category: "Career",
      title: "Review your resume and application strategy",
      description: `You have ${rejectedApplications.length} rejected application(s). Review your resume, project descriptions and alignment with job requirements.`,
      reason: "Multiple applications are marked as Rejected. This is a useful opportunity to review your approach.",
      action: "Improve resume",
      priority: "Medium",
      route: "/resume",
    });
  }

  if (safeApplications.length === 0) {
    addRecommendation(recommendations, {
      id: "start-career",
      category: "Career",
      title: "Start exploring career opportunities",
      description: "Add an internship or job opportunity to your career tracker and begin planning your career journey.",
      reason: "No career applications are currently recorded.",
      action: "Explore careers",
      priority: "Low",
      route: "/career",
    });
  }

  // 5. RESUME ANALYSIS
  const resumeSkills = Array.isArray(resume?.skills)
    ? resume.skills.filter((skill) => String(skill).trim())
    : [];

  const resumeProjects = Array.isArray(resume?.projects)
    ? resume.projects.filter(
        (project) => project?.title || project?.description
      )
    : [];

  const resumeEducation = Array.isArray(resume?.education)
    ? resume.education.filter(
        (item) => item?.degree || item?.institution
      )
    : [];

  const resumeCertifications = Array.isArray(resume?.certifications)
    ? resume.certifications.filter(
        (item) => item?.name || item?.organization
      )
    : [];

  if (!resume) {
    addRecommendation(recommendations, {
      id: "create-resume",
      category: "Career",
      title: "Create your professional resume",
      description: "Build your resume with your education, skills, projects and certifications.",
      reason: "No saved resume was found in your account.",
      action: "Create resume",
      priority: "Medium",
      route: "/resume",
    });
  } else {
    if (resumeSkills.length < 3) {
      addRecommendation(recommendations, {
        id: "resume-skills",
        category: "Career",
        title: "Add more skills to your resume",
        description: "Add relevant technical and professional skills that accurately reflect your abilities.",
        reason: `Your resume currently contains ${resumeSkills.length} skill(s).`,
        action: "Update resume",
        priority: "Medium",
        route: "/resume",
      });
    }

    if (resumeProjects.length === 0) {
      addRecommendation(recommendations, {
        id: "resume-projects",
        category: "Career",
        title: "Showcase your projects",
        description: "Add an academic or personal project with its purpose, technologies and your contribution.",
        reason: "Your saved resume does not contain any projects.",
        action: "Add projects",
        priority: "Medium",
        route: "/resume",
      });
    }

    if (resumeEducation.length === 0) {
      addRecommendation(recommendations, {
        id: "resume-education",
        category: "Career",
        title: "Add your education details",
        description: "Include your degree, institution, academic year and current grade in your resume.",
        reason: "Your resume does not contain education details.",
        action: "Update education",
        priority: "Medium",
        route: "/resume",
      });
    }

    if (resumeCertifications.length === 0) {
      addRecommendation(recommendations, {
        id: "resume-certifications",
        category: "Career",
        title: "Highlight your certifications",
        description: "Add relevant courses or certifications you have actually completed.",
        reason: "No certifications are currently listed in your resume.",
        action: "Add certifications",
        priority: "Low",
        route: "/resume",
      });
    }
  }

  // 6. SCHOLARSHIP TRACKER
  const savedScholarships = safeScholarships.filter(
    (item) => item.status === "Saved"
  );

  const appliedScholarships = safeScholarships.filter(
    (item) => item.status === "Applied"
  );

  const approvedScholarships = safeScholarships.filter(
    (item) => item.status === "Approved"
  );

  if (savedScholarships.length > 0) {
    addRecommendation(recommendations, {
      id: "scholarships",
      category: "Scholarships",
      title: "Review your saved scholarships",
      description: `You have ${savedScholarships.length} saved scholarship opportunity/opportunities. Check their eligibility conditions and application deadlines.`,
      reason: "These opportunities are currently marked as Saved.",
      action: "Review scholarships",
      priority: "Medium",
      route: "/scholarships",
    });
  }

  if (appliedScholarships.length > 0) {
    addRecommendation(recommendations, {
      id: "scholarship-follow-up",
      category: "Scholarships",
      title: "Track your scholarship applications",
      description: `You have ${appliedScholarships.length} scholarship application(s) marked as Applied. Check for updates from the respective providers.`,
      reason: "Your scholarship tracker contains submitted applications.",
      action: "Track applications",
      priority: "Low",
      route: "/scholarships",
    });
  }

  if (approvedScholarships.length > 0) {
    addRecommendation(recommendations, {
      id: "scholarship-approved",
      category: "Scholarships",
      title: "Review your approved scholarships",
      description: `Congratulations! ${approvedScholarships.length} scholarship application(s) are marked as Approved. Check the provider's next steps and requirements.`,
      reason: "Your scholarship tracker contains approved applications.",
      action: "View scholarships",
      priority: "Low",
      route: "/scholarships",
    });
  }

  if (safeScholarships.length === 0) {
    addRecommendation(recommendations, {
      id: "find-scholarships",
      category: "Scholarships",
      title: "Explore scholarship opportunities",
      description: "Visit the Scholarship Matcher to review the available sample opportunities and save those that may suit your academic profile.",
      reason: "You have not saved any scholarship opportunities yet.",
      action: "Explore scholarships",
      priority: "Low",
      route: "/scholarships",
    });
  }

  return [
    ...new Map(
      recommendations.map((item) => [item.id, item])
    ).values(),
  ].sort(
    (a, b) =>
      PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  );
}
