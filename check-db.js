const { updateStudentProfile, getApplicants, updateApplicantDetails, createApplicant } = require('./src/lib/db');

async function run() {
  try {
    const studentId = 'REG01';
    
    // Update details in database
    const updated = await updateStudentProfile(studentId, {
      name: 'Diss Test',
      email: 'diss@gmail.com',
      contact_number: '7896981712',
      address: 'Guwahati',
      priority_1: 'Computer Science & Engineering',
      priority_2: 'Business Administration',
      priority_3: 'Mechanical Engineering'
    });

    console.log('updated student:', updated);

    if (!updated) {
      console.log('Failed to update student profile');
      return;
    }

    const isBasicInfoComplete = 
      updated.name && 
      updated.email && 
      updated.contact_number && 
      updated.address;

    const arePreferencesComplete = 
      updated.priority_1 && 
      updated.priority_2 && 
      updated.priority_3;

    const isFeePaid = updated.fee_application === true;

    let applicantCreated = false;
    
    const applicants = await getApplicants();
    const existingApplicant = applicants.find(app => app.student_id === updated.id);
    console.log('existingApplicant:', existingApplicant);

    if (existingApplicant) {
      const syncRes = await updateApplicantDetails(existingApplicant.id, {
        name: updated.name,
        email: updated.email,
        contact_number: updated.contact_number,
        address: updated.address,
        priority_1: updated.priority_1 || '',
        priority_2: updated.priority_2 || '',
        priority_3: updated.priority_3 || '',
        paid: updated.fee_application === true
      });
      console.log('Sync result:', syncRes);
    } else {
      console.log('No existing applicant found!');
    }
  } catch (err) {
    console.error('Error caught in run:', err);
  }
}

run();
