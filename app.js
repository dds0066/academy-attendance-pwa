// React와 Lucide 아이콘 구조 분해
const { useState, useEffect, createElement } = React;
const { createRoot } = ReactDOM;
const {
  Plus, User, Calendar, Edit, Save, X, Clock, UserX, BookOpen, 
  Check, AlertCircle, Users, CalendarDays, Search, Database
} = lucideReact;

const AcademyAttendanceApp = () => {
  // 저장 관련 상태
  const [storageEnabled, setStorageEnabled] = useState(false);
  const [showStorageRequest, setShowStorageRequest] = useState(false);
  const [showStorageInfo, setShowStorageInfo] = useState(false);

  // 기본 데이터 - 저장된 데이터가 없을 때만 사용
  const defaultStudents = [
    { id: 1, name: '김민수', phone: '010-1234-5678', grade: '중1', subject: '중1종합' },
    { id: 2, name: '이지영', phone: '010-2345-6789', grade: '중2', subject: '중2영어' },
    { id: 3, name: '박준호', phone: '010-3456-7890', grade: '초6', subject: '초6수학' },
    { id: 4, name: '최소영', phone: '010-4567-8901', grade: '고1', subject: '고1수학' }
  ];

  const defaultSchedule = {
    0: [{ id: 1006, startTime: '10:00', endTime: '12:00', subject: '초6수학' }],
    1: [{ id: 1001, startTime: '09:00', endTime: '11:00', subject: '중1종합' }],
    2: [{ id: 1002, startTime: '14:00', endTime: '16:00', subject: '중2영어' }],
    3: [{ id: 1003, startTime: '10:00', endTime: '12:00', subject: '초6수학' }],
    4: [{ id: 1004, startTime: '16:00', endTime: '18:00', subject: '고1수학' }],
    5: [{ id: 1005, startTime: '15:00', endTime: '17:00', subject: '중1종합' }],
    6: [{ id: 1007, startTime: '09:00', endTime: '11:00', subject: '중2영어' }]
  };

  // 저장소에서 데이터 불러오기
  const loadFromStorage = (key, defaultValue) => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        console.log(`${key} 불러오기 성공:`, parsed);
        return parsed;
      }
    } catch (error) {
      console.error(`${key} 불러오기 실패:`, error);
    }
    return defaultValue;
  };

  // 초기 상태 설정
  const [students, setStudents] = useState(() => {
    try {
      const testKey = 'test-storage-access';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      
      const savedStudents = loadFromStorage('academy-students', defaultStudents);
      return savedStudents;
    } catch (error) {
      console.log('저장소 접근 불가, 기본 데이터 사용');
      return defaultStudents;
    }
  });
  
  const [schedule, setSchedule] = useState(() => {
    try {
      return loadFromStorage('academy-schedule', defaultSchedule);
    } catch (error) {
      return defaultSchedule;
    }
  });
  
  const [attendance, setAttendance] = useState(() => {
    try {
      return loadFromStorage('academy-attendance', {});
    } catch (error) {
      return {};
    }
  });

  // 초기화 시 저장소 상태 확인 및 허용 요청
  useEffect(() => {
    const checkInitialStorage = () => {
      try {
        const testKey = 'storage-init-test';
        localStorage.setItem(testKey, 'test');
        localStorage.removeItem(testKey);
        
        const storageDecision = localStorage.getItem('storage-decision');
        
        if (storageDecision === 'allowed') {
          setStorageEnabled(true);
          console.log('✅ 이전 저장 설정 복원: 허용됨');
        } else if (storageDecision === 'denied') {
          setStorageEnabled(false);
          console.log('❌ 이전 저장 설정 복원: 거부됨');
        } else {
          setStorageEnabled(false);
          setShowStorageRequest(true);
          console.log('🆕 최초 실행 - 저장 허용 요청 표시');
        }
      } catch (error) {
        setStorageEnabled(false);
        console.log('❌ localStorage 사용 불가:', error);
        
        setTimeout(() => {
          alert('⚠️ 브라우저에서 데이터 저장을 지원하지 않습니다.\n시크릿 모드가 아닌지 확인해주세요.');
        }, 1000);
      }
    };

    checkInitialStorage();
    
    // 로딩 화면 제거
    setTimeout(() => {
      const loading = document.getElementById('loading');
      if (loading) {
        loading.style.opacity = '0';
        setTimeout(() => loading.remove(), 300);
      }
    }, 1500);
  }, []);

  // 데이터 변경 시 자동 저장
  useEffect(() => {
    if (storageEnabled) {
      saveToStorage('academy-students', students);
    }
  }, [students, storageEnabled]);

  useEffect(() => {
    if (storageEnabled) {
      saveToStorage('academy-schedule', schedule);
    }
  }, [schedule, storageEnabled]);

  useEffect(() => {
    if (storageEnabled) {
      saveToStorage('academy-attendance', attendance);
    }
  }, [attendance, storageEnabled]);

  // 안전한 localStorage 저장 함수
  const saveToStorage = (key, data) => {
    if (!storageEnabled) {
      if (!showStorageRequest) {
        setShowStorageRequest(true);
      }
      return false;
    }
    try {
      const jsonData = JSON.stringify(data);
      localStorage.setItem(key, jsonData);
      console.log(`✅ ${key} 저장 성공`);
      return true;
    } catch (error) {
      console.error(`❌ ${key} 저장 실패:`, error);
      alert('저장 공간이 부족하거나 저장에 실패했습니다.');
      return false;
    }
  };

  // 저장 허용 요청
  const requestStorage = async () => {
    try {
      console.log('저장 허용 요청 시작');
      
      // 1. Storage API 권한 요청 (최신 브라우저)
      if ('storage' in navigator && 'estimate' in navigator.storage) {
        try {
          const estimate = await navigator.storage.estimate();
          console.log('Storage API 사용 가능:', estimate);
        } catch (error) {
          console.log('Storage API 오류:', error);
        }
      }
      
      // 2. Persistent Storage 권한 요청
      if ('storage' in navigator && 'persist' in navigator.storage) {
        try {
          const persistent = await navigator.storage.persist();
          console.log('Persistent Storage 권한:', persistent);
          if (persistent) {
            // 진동 피드백 (지원되는 경우)
            if ('vibrate' in navigator) {
              navigator.vibrate([100, 50, 100]);
            }
          }
        } catch (error) {
          console.log('Persistent Storage 오류:', error);
        }
      }
      
      // 3. 기본 localStorage 테스트
      const testKey = 'storage-permission-test';
      localStorage.setItem(testKey, 'test');
      const testResult = localStorage.getItem(testKey);
      localStorage.removeItem(testKey);
      
      if (testResult !== 'test') {
        throw new Error('localStorage 테스트 실패');
      }
      
      console.log('localStorage 테스트 성공');
      
      // 4. 저장 상태 활성화 및 사용자 선택 기록
      setStorageEnabled(true);
      localStorage.setItem('storage-decision', 'allowed');
      
      // 5. 현재 데이터를 모두 저장
      localStorage.setItem('academy-students', JSON.stringify(students));
      localStorage.setItem('academy-schedule', JSON.stringify(schedule));
      localStorage.setItem('academy-attendance', JSON.stringify(attendance));
      
      console.log('모든 데이터 저장 완료');
      
      // 6. 모달 닫기
      setShowStorageRequest(false);
      
      // 7. 성공 알림 (iOS 스타일)
      setTimeout(() => {
        if ('vibrate' in navigator) {
          navigator.vibrate(200);
        }
        alert('✅ 데이터 저장이 활성화되었습니다!\n이제 데이터가 안전하게 보관됩니다.');
      }, 100);
      
    } catch (error) {
      console.error('저장 실패:', error);
      setStorageEnabled(false);
      localStorage.setItem('storage-decision', 'denied');
      setShowStorageRequest(false);
      
      setTimeout(() => {
        alert(`❌ 저장 기능을 사용할 수 없습니다.\n\n해결 방법:\n• 브라우저 주소창 왼쪽 자물쇠 아이콘 클릭\n• 사이트 설정에서 저장소/쿠키 허용\n• 시크릿 모드가 아닌 일반 모드 사용\n\n오류: ${error.message}`);
      }, 100);
    }
  };

  // 저장 거부
  const denyStorage = () => {
    setStorageEnabled(false);
    setShowStorageRequest(false);
    localStorage.setItem('storage-decision', 'denied');
    
    setTimeout(() => {
      alert('⚠️ 저장 기능을 사용하지 않습니다.\n페이지를 새로고침하면 데이터가 사라집니다.\n\n언제든지 헤더의 저장 상태 버튼을 눌러 다시 설정할 수 있습니다.');
    }, 100);
  };

  const [currentView, setCurrentView] = useState(() => {
    // URL 파라미터에서 초기 뷰 설정
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('view') || 'students';
  });
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [editingStudent, setEditingStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // 학생 추가 관련 상태
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStudent, setNewStudent] = useState({ 
    name: '', 
    phone: '', 
    grade: '', 
    subject: '', 
    customGrade: '', 
    customSubject: '' 
  });
  const [showCustomGrade, setShowCustomGrade] = useState(false);
  const [showCustomSubject, setShowCustomSubject] = useState(false);
  
  // 시간표 관련 상태
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [newClasses, setNewClasses] = useState({
    0: { startTime: '', endTime: '', subject: '' },
    1: { startTime: '', endTime: '', subject: '' },
    2: { startTime: '', endTime: '', subject: '' },
    3: { startTime: '', endTime: '', subject: '' },
    4: { startTime: '', endTime: '', subject: '' },
    5: { startTime: '', endTime: '', subject: '' },
    6: { startTime: '', endTime: '', subject: '' }
  });

  // 모달 상태
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState('');
  const [deleteCallback, setDeleteCallback] = useState(null);
  const [showAttendanceDetail, setShowAttendanceDetail] = useState(false);
  const [attendanceDetailData, setAttendanceDetailData] = useState(null);

  const weekDays = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
  const standardGrades = ['초4', '초5', '초6', '중1', '중2', '중3', '고1', '고2', '고3'];
  const standardSubjects = [
    '초4종합', '초4수학', '초4영어', '초5종합', '초5수학', '초5영어', 
    '초6종합', '초6수학', '초6영어', '중1종합', '중1수학', '중1영어',
    '중2종합', '중2수학', '중2영어', '중3종합', '중3수학', '중3영어',
    '고1종합', '고1수학', '고1영어', '고2종합', '고2수학', '고2영어',
    '고3종합', '고3수학', '고3영어'
  ];

  // URL 변경 시 뷰 업데이트
  useEffect(() => {
    const handlePopState = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const view = urlParams.get('view') || 'students';
      setCurrentView(view);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // 뷰 변경 시 URL 업데이트
  const changeView = (view) => {
    setCurrentView(view);
    const url = new URL(window.location);
    url.searchParams.set('view', view);
    window.history.pushState({}, '', url);
  };

  // 날짜 포맷팅 함수
  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  // 출석 상태 설정
  const setAttendanceStatus = (studentId, date, status) => {
    const dateStr = formatDate(date);
    setAttendance(prev => ({
      ...prev,
      [dateStr]: {
        ...prev[dateStr],
        [studentId]: status
      }
    }));
    
    // 햅틱 피드백 (지원되는 경우)
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
  };

  // 출석 상태 가져오기
  const getAttendanceStatus = (studentId, date) => {
    const dateStr = formatDate(date);
    return attendance[dateStr]?.[studentId] || 'none';
  };

  // 학생의 수업 시간 가져오기
  const getStudentSchedule = (studentSubject, dayOfWeek) => {
    const dayClasses = schedule[dayOfWeek] || [];
    return dayClasses.find(classItem => classItem.subject === studentSubject);
  };

  // 오늘 수업 있는 학생들 가져오기
  const getTodayStudents = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const todayClasses = schedule[dayOfWeek] || [];
    
    return students.filter(student => 
      todayClasses.some(classItem => classItem.subject === student.subject)
    );
  };

  // 학생 추가
  const addStudent = () => {
    if (newStudent.name.trim()) {
      const id = Date.now();
      const finalGrade = newStudent.grade === 'custom' ? newStudent.customGrade : newStudent.grade;
      const finalSubject = newStudent.subject === 'custom' ? newStudent.customSubject : newStudent.subject;
      
      const newStudentData = { 
        ...newStudent, 
        grade: finalGrade, 
        subject: finalSubject, 
        id 
      };
      
      setStudents(prev => [newStudentData, ...prev]);
      resetAddForm();
      
      // 성공 피드백
      if ('vibrate' in navigator) {
        navigator.vibrate(100);
      }
    }
  };

  // 학생 추가 폼 리셋
  const resetAddForm = () => {
    setNewStudent({ name: '', phone: '', grade: '', subject: '', customGrade: '', customSubject: '' });
    setShowAddForm(false);
    setShowCustomGrade(false);
    setShowCustomSubject(false);
  };

  // 학생 수정
  const updateStudent = (id, updatedStudent) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updatedStudent } : s));
    setEditingStudent(null);
    
    if ('vibrate' in navigator) {
      navigator.vibrate(100);
    }
  };

  // 학생 삭제
  const handleDeleteStudent = (studentId, studentName) => {
    setDeleteMessage(`정말로 "${studentName}" 학생을 삭제하시겠습니까?`);
    setDeleteCallback(() => () => {
      setStudents(prev => prev.filter(s => s.id !== studentId));
      setShowDeleteConfirm(false);
      
      if ('vibrate' in navigator) {
        navigator.vibrate(200);
      }
    });
    setShowDeleteConfirm(true);
  };

  // 수업 추가
  const addClass = (dayIndex) => {
    const classData = newClasses[dayIndex];
    if (classData.startTime && classData.endTime && classData.subject) {
      const id = Date.now();
      const newClassData = { ...classData, id };
      
      setSchedule(prev => ({
        ...prev,
        [dayIndex]: [...(prev[dayIndex] || []), newClassData]
      }));
      
      setNewClasses(prev => ({
        ...prev,
        [dayIndex]: { startTime: '', endTime: '', subject: '' }
      }));
      setEditingSchedule(null);
      
      if ('vibrate' in navigator) {
        navigator.vibrate(100);
      }
    }
  };

  // 수업 삭제
  const handleDeleteClass = (dayIndex, classId, classSubject) => {
    setDeleteMessage(`정말로 "${classSubject}" 수업을 삭제하시겠습니까?`);
    setDeleteCallback(() => () => {
      setSchedule(prev => {
        const newSchedule = { ...prev };
        newSchedule[dayIndex] = (newSchedule[dayIndex] || []).filter(c => c.id !== classId);
        return newSchedule;
      });
      setShowDeleteConfirm(false);
      
      if ('vibrate' in navigator) {
        navigator.vibrate(200);
      }
    });
    setShowDeleteConfirm(true);
  };

  // 달력 날짜 생성
  const getCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      days.push(date);
    }
    return days;
  };

  // 출석 상세 정보 표시
  const showAttendanceDetails = (date, status, studentNames) => {
    const statusNames = {
      absent: '결석'
    };
    
    setAttendanceDetailData({
      date: date.toLocaleDateString('ko-KR', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        weekday: 'long'
      }),
      status: statusNames[status],
      students: studentNames
    });
    setShowAttendanceDetail(true);
  };

  // 삭제 확인/취소
  const confirmDelete = () => {
    if (deleteCallback) {
      deleteCallback();
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setDeleteCallback(null);
    setDeleteMessage('');
  };

  // 학생 검색 필터링
  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.grade.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 나머지 컴포넌트들은 다음 파일에서 계속...
  // EditStudentForm 컴포넌트
  const EditStudentForm = ({ student, onSave, onCancel }) => {
    const [editData, setEditData] = useState(student);
    const [showCustomGradeEdit, setShowCustomGradeEdit] = useState(
      !standardGrades.includes(student.grade)
    );
    const [showCustomSubjectEdit, setShowCustomSubjectEdit] = useState(
      !standardSubjects.includes(student.subject)
    );

    return createElement('div', { className: 'space-y-3' }, [
      createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-3' }, [
        createElement('input', {
          key: 'name',
          type: 'text',
          value: editData.name,
          onChange: (e) => setEditData(prev => ({ ...prev, name: e.target.value })),
          className: 'border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500',
          placeholder: '이름'
        }),
        createElement('input', {
          key: 'phone',
          type: 'tel',
          value: editData.phone,
          onChange: (e) => setEditData(prev => ({ ...prev, phone: e.target.value })),
          className: 'border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500',
          placeholder: '전화번호'
        }),
        
        showCustomGradeEdit ? 
          createElement('input', {
            key: 'customGrade',
            type: 'text',
            value: editData.grade,
            onChange: (e) => setEditData(prev => ({ ...prev, grade: e.target.value })),
            className: 'border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500',
            placeholder: '학년을 직접 입력하세요'
          }) :
          createElement('select', {
            key: 'grade',
            value: standardGrades.includes(editData.grade) ? editData.grade : 'custom',
            onChange: (e) => {
              if (e.target.value === 'custom') {
                setShowCustomGradeEdit(true);
              } else {
                setShowCustomGradeEdit(false);
                setEditData(prev => ({ ...prev, grade: e.target.value }));
              }
            },
            className: 'border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
          }, [
            createElement('option', { key: 'empty', value: '' }, '학년 선택'),
            createElement('optgroup', { key: 'elementary', label: '초등부' }, [
              createElement('option', { key: 'grade4', value: '초4' }, '초4'),
              createElement('option', { key: 'grade5', value: '초5' }, '초5'),
              createElement('option', { key: 'grade6', value: '초6' }, '초6')
            ]),
            createElement('optgroup', { key: 'middle', label: '중등부' }, [
              createElement('option', { key: 'middle1', value: '중1' }, '중1'),
              createElement('option', { key: 'middle2', value: '중2' }, '중2'),
              createElement('option', { key: 'middle3', value: '중3' }, '중3')
            ]),
            createElement('optgroup', { key: 'high', label: '고등부' }, [
              createElement('option', { key: 'high1', value: '고1' }, '고1'),
              createElement('option', { key: 'high2', value: '고2' }, '고2'),
              createElement('option', { key: 'high3', value: '고3' }, '고3')
            ]),
            createElement('option', { key: 'custom', value: 'custom' }, '📝 직접입력')
          ]),
        
        showCustomSubjectEdit ? 
          createElement('input', {
            key: 'customSubject',
            type: 'text',
            value: editData.subject,
            onChange: (e) => setEditData(prev => ({ ...prev, subject: e.target.value })),
            className: 'border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500',
            placeholder: '수업명을 직접 입력하세요'
          }) :
          createElement('select', {
            key: 'subject',
            value: standardSubjects.includes(editData.subject) ? editData.subject : 'custom',
            onChange: (e) => {
              if (e.target.value === 'custom') {
                setShowCustomSubjectEdit(true);
              } else {
                setShowCustomSubjectEdit(false);
                setEditData(prev => ({ ...prev, subject: e.target.value }));
              }
            },
            className: 'border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
          }, [
            createElement('option', { key: 'empty', value: '' }, '수업 선택'),
            createElement('optgroup', { key: 'elementary', label: '초등부' }, 
              standardSubjects.filter(s => s.startsWith('초')).map(subject =>
                createElement('option', { key: subject, value: subject }, subject)
              )
            ),
            createElement('optgroup', { key: 'middle', label: '중등부' },
              standardSubjects.filter(s => s.startsWith('중')).map(subject =>
                createElement('option', { key: subject, value: subject }, subject)
              )
            ),
            createElement('optgroup', { key: 'high', label: '고등부' },
              standardSubjects.filter(s => s.startsWith('고')).map(subject =>
                createElement('option', { key: subject, value: subject }, subject)
              )
            ),
            createElement('option', { key: 'custom', value: 'custom' }, '📝 직접입력')
          ])
      ]),
      
      createElement('div', { className: 'flex gap-2 pt-2' }, [
        createElement('button', {
          key: 'save',
          onClick: () => onSave(editData),
          className: 'bg-green-500 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-green-600 transition-colors'
        }, [
          createElement(Save, { key: 'icon', size: 16 }),
          '저장'
        ]),
        createElement('button', {
          key: 'cancel',
          onClick: onCancel,
          className: 'bg-gray-500 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-gray-600 transition-colors'
        }, [
          createElement(X, { key: 'icon', size: 16 }),
          '취소'
        ])
      ])
    ]);
  };

  return createElement('div', { className: 'min-h-screen bg-gray-100' }, [
    // 헤더
    createElement('div', { 
      key: 'header',
      className: 'bg-blue-600 text-white p-4 shadow-lg safe-area-top' 
    }, [
      createElement('div', { className: 'container mx-auto flex items-center justify-between' }, [
        createElement('h1', { 
          className: 'text-xl md:text-2xl font-bold flex items-center gap-2' 
        }, [
          createElement(BookOpen, { key: 'icon', size: 24 }),
          '학원 출석 관리'
        ]),
        createElement('div', { className: 'flex items-center gap-2' }, [
          // 저장 상태 표시 버튼
          createElement('button', {
            key: 'storage-status',
            onClick: () => setShowStorageInfo(true),
            className: `text-xs px-2 py-1 rounded-full border transition-colors ${
              storageEnabled 
                ? 'bg-green-500 border-green-400 text-white' 
                : 'bg-yellow-500 border-yellow-400 text-white'
            }`,
            title: storageEnabled ? '저장 활성화됨' : '임시 사용 중'
          }, [
            createElement(Database, { key: 'icon', size: 12, className: 'inline mr-1' }),
            storageEnabled ? '저장됨' : '임시'
          ]),
          createElement('div', { 
            key: 'date',
            className: 'text-xs md:text-sm bg-blue-500 px-2 md:px-3 py-1 md:py-2 rounded-lg' 
          }, new Date().toLocaleDateString('ko-KR', { 
            month: 'short', 
            day: 'numeric',
            weekday: 'short'
          }))
        ])
      ])
    ]),

    // 네비게이션
    createElement('div', { 
      key: 'navigation',
      className: 'bg-white shadow-sm border-b' 
    }, [
      createElement('div', { className: 'container mx-auto' }, [
        createElement('div', { className: 'flex overflow-x-auto' }, [
          createElement('button', {
            key: 'students-tab',
            onClick: () => changeView('students'),
            className: `flex items-center gap-2 px-4 md:px-6 py-3 md:py-4 border-b-2 transition-all whitespace-nowrap ${
              currentView === 'students' 
                ? 'border-blue-500 text-blue-600 bg-blue-50' 
                : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'
            }`
          }, [
            createElement(Users, { key: 'icon', size: 16 }),
            '학생 관리'
          ]),
          createElement('button', {
            key: 'schedule-tab',
            onClick: () => changeView('schedule'),
            className: `flex items-center gap-2 px-4 md:px-6 py-3 md:py-4 border-b-2 transition-all whitespace-nowrap ${
              currentView === 'schedule' 
                ? 'border-blue-500 text-blue-600 bg-blue-50' 
                : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'
            }`
          }, [
            createElement(Clock, { key: 'icon', size: 16 }),
            '시간표 관리'
          ]),
          createElement('button', {
            key: 'attendance-tab',
            onClick: () => changeView('attendance'),
            className: `flex items-center gap-2 px-4 md:px-6 py-3 md:py-4 border-b-2 transition-all whitespace-nowrap ${
              currentView === 'attendance' 
                ? 'border-blue-500 text-blue-600 bg-blue-50' 
                : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'
            }`
          }, [
            createElement(CalendarDays, { key: 'icon', size: 16 }),
            '출석 관리'
          ])
        ])
      ])
    ]),

    // 메인 컨텐츠
    createElement('div', { 
      key: 'main-content',
      className: 'container mx-auto p-4 pb-8 safe-area-bottom' 
    }, [
      // 학생 관리 화면
      currentView === 'students' && createElement('div', { 
        key: 'students-view',
        className: 'space-y-6' 
      }, [
        createElement('div', { 
          className: 'flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4' 
        }, [
          createElement('h2', { className: 'text-xl font-semibold text-gray-800' }, '학생 관리'),
          createElement('div', { className: 'flex flex-col sm:flex-row gap-3 w-full sm:w-auto' }, [
            createElement('div', { className: 'relative' }, [
              createElement(Search, { 
                key: 'search-icon',
                size: 18, 
                className: 'absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400' 
              }),
              createElement('input', {
                key: 'search-input',
                type: 'text',
                placeholder: '학생 검색...',
                value: searchTerm,
                onChange: (e) => setSearchTerm(e.target.value),
                className: 'pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64'
              })
            ]),
            createElement('button', {
              key: 'add-student',
              onClick: () => setShowAddForm(true),
              className: 'bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-600 transition-colors whitespace-nowrap'
            }, [
              createElement(Plus, { key: 'icon', size: 16 }),
              '학생 추가'
            ])
          ])
        ]),

        // 학생 추가 폼
        showAddForm && createElement('div', { 
          key: 'add-form',
          className: 'bg-white rounded-lg shadow-md p-6' 
        }, [
          createElement('h3', { className: 'text-lg font-medium mb-4' }, '새 학생 추가'),
          createElement('div', { className: 'space-y-4' }, [
            createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-4' }, [
              createElement('input', {
                key: 'name',
                type: 'text',
                placeholder: '이름',
                value: newStudent.name,
                onChange: (e) => setNewStudent(prev => ({ ...prev, name: e.target.value })),
                className: 'border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
              }),
              createElement('input', {
                key: 'phone',
                type: 'tel',
                placeholder: '전화번호',
                value: newStudent.phone,
                onChange: (e) => setNewStudent(prev => ({ ...prev, phone: e.target.value })),
                className: 'border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
              }),
              
              // 학년 선택 (간소화된 버전)
              showCustomGrade ? 
                createElement('input', {
                  key: 'customGrade',
                  type: 'text',
                  placeholder: '학년을 직접 입력하세요',
                  value: newStudent.customGrade,
                  onChange: (e) => setNewStudent(prev => ({ ...prev, customGrade: e.target.value })),
                  className: 'border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
                }) :
                createElement('select', {
                  key: 'grade',
                  value: newStudent.grade,
                  onChange: (e) => {
                    if (e.target.value === 'custom') {
                      setShowCustomGrade(true);
                      setNewStudent(prev => ({ ...prev, grade: 'custom' }));
                    } else {
                      setShowCustomGrade(false);
                      setNewStudent(prev => ({ ...prev, grade: e.target.value, customGrade: '' }));
                    }
                  },
                  className: 'border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
                }, [
                  createElement('option', { key: 'empty', value: '' }, '학년 선택'),
                  ...standardGrades.map(grade => 
                    createElement('option', { key: grade, value: grade }, grade)
                  ),
                  createElement('option', { key: 'custom', value: 'custom' }, '📝 직접입력')
                ]),
              
              // 수업 선택 (간소화된 버전)
              showCustomSubject ? 
                createElement('input', {
                  key: 'customSubject',
                  type: 'text',
                  placeholder: '수업명을 직접 입력하세요',
                  value: newStudent.customSubject,
                  onChange: (e) => setNewStudent(prev => ({ ...prev, customSubject: e.target.value })),
                  className: 'border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
                }) :
                createElement('select', {
                  key: 'subject',
                  value: newStudent.subject,
                  onChange: (e) => {
                    if (e.target.value === 'custom') {
                      setShowCustomSubject(true);
                      setNewStudent(prev => ({ ...prev, subject: 'custom' }));
                    } else {
                      setShowCustomSubject(false);
                      setNewStudent(prev => ({ ...prev, subject: e.target.value, customSubject: '' }));
                    }
                  },
                  className: 'border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
                }, [
                  createElement('option', { key: 'empty', value: '' }, '수업 선택'),
                  ...standardSubjects.map(subject => 
                    createElement('option', { key: subject, value: subject }, subject)
                  ),
                  createElement('option', { key: 'custom', value: 'custom' }, '📝 직접입력')
                ])
            ]),
            
            createElement('div', { className: 'flex gap-2 pt-2' }, [
              createElement('button', {
                key: 'save',
                onClick: addStudent,
                className: 'bg-green-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-600 transition-colors'
              }, [
                createElement(Save, { key: 'icon', size: 16 }),
                '저장'
              ]),
              createElement('button', {
                key: 'cancel',
                onClick: resetAddForm,
                className: 'bg-gray-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-600 transition-colors'
              }, [
                createElement(X, { key: 'icon', size: 16 }),
                '취소'
              ])
            ])
          ])
        ]),

        // 학생 목록
        createElement('div', { 
          key: 'student-list',
          className: 'bg-white rounded-lg shadow-md' 
        }, [
          createElement('div', { className: 'p-4 border-b' }, [
            createElement('h3', { className: 'text-lg font-medium' }, [
              `등록된 학생 (${filteredStudents.length}명)`,
              searchTerm && createElement('span', { 
                key: 'search-result',
                className: 'text-sm text-gray-500 ml-2' 
              }, `(전체 ${students.length}명 중 검색 결과)`)
            ])
          ]),
          createElement('div', { className: 'divide-y' }, [
            ...filteredStudents.map(student => 
              createElement('div', { 
                key: student.id, 
                className: 'p-4' 
              }, [
                editingStudent === student.id ? 
                  createElement(EditStudentForm, {
                    key: 'edit-form',
                    student: student,
                    onSave: (updatedStudent) => updateStudent(student.id, updatedStudent),
                    onCancel: () => setEditingStudent(null)
                  }) :
                  createElement('div', { className: 'flex items-start justify-between' }, [
                    createElement('div', { className: 'flex items-start gap-4 flex-1' }, [
                      createElement('div', { 
                        className: 'w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-medium' 
                      }, student.name.charAt(0)),
                      createElement('div', { className: 'flex-1' }, [
                        createElement('div', { className: 'font-medium text-gray-900 text-lg' }, student.name),
                        createElement('div', { className: 'text-sm text-gray-600' }, `${student.grade} • ${student.subject}`),
                        createElement('div', { className: 'text-sm text-gray-500' }, student.phone),
                        
                        // 오늘 수업 시간과 출석 버튼들
                        (() => {
                          const today = new Date();
                          const todaySchedule = getStudentSchedule(student.subject, today.getDay());
                          const currentStatus = getAttendanceStatus(student.id, today);
                          
                          return createElement('div', { className: 'mt-2 space-y-2' }, [
                            // 오늘 수업 시간
                            createElement('div', { 
                              className: `text-xs px-2 py-1 rounded-full inline-block ${
                                todaySchedule 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-gray-100 text-gray-600'
                              }`
                            }, todaySchedule 
                              ? `오늘 ${todaySchedule.startTime} - ${todaySchedule.endTime}`
                              : '오늘 수업 없음'
                            ),
                            
                            // 출석 상태 버튼들
                            createElement('div', { className: 'flex flex-wrap gap-1' }, [
                              createElement('button', {
                                key: 'absent',
                                onClick: () => setAttendanceStatus(student.id, today, 'absent'),
                                className: `px-2 py-1 rounded text-xs border transition-colors ${
                                  currentStatus === 'absent'
                                    ? 'bg-red-500 text-white border-red-500'
                                    : 'text-red-600 border-red-300 hover:bg-red-50'
                                }`
                              }, '결석'),
                              createElement('button', {
                                key: 'early',
                                onClick: () => setAttendanceStatus(student.id, today, 'early'),
                                className: `px-2 py-1 rounded text-xs border transition-colors ${
                                  currentStatus === 'early'
                                    ? 'bg-orange-500 text-white border-orange-500'
                                    : 'text-orange-600 border-orange-300 hover:bg-orange-50'
                                }`
                              }, '조퇴'),
                              createElement('button', {
                                key: 'late',
                                onClick: () => setAttendanceStatus(student.id, today, 'late'),
                                className: `px-2 py-1 rounded text-xs border transition-colors ${
                                  currentStatus === 'late'
                                    ? 'bg-yellow-500 text-white border-yellow-500'
                                    : 'text-yellow-600 border-yellow-300 hover:bg-yellow-50'
                                }`
                              }, '지각'),
                              createElement('button', {
                                key: 'present',
                                onClick: () => setAttendanceStatus(student.id, today, 'present'),
                                disabled: currentStatus !== 'absent',
                                className: `px-2 py-1 rounded text-xs border transition-colors ${
                                  currentStatus !== 'absent'
                                    ? 'bg-gray-200 text-gray-400 border-gray-200 cursor-not-allowed'
                                    : currentStatus === 'present'
                                    ? 'bg-green-500 text-white border-green-500'
                                    : 'text-green-600 border-green-300 hover:bg-green-50'
                                }`
                              }, '등원')
                            ]),
                            
                            // 현재 출석 상태 표시
                            currentStatus !== 'none' && createElement('div', { 
                              className: 'text-xs text-gray-600' 
                            }, [
                              '현재 상태: ',
                              createElement('span', { 
                                key: 'status',
                                className: `font-medium ${
                                  currentStatus === 'present' ? 'text-green-600' :
                                  currentStatus === 'late' ? 'text-yellow-600' :
                                  currentStatus === 'early' ? 'text-orange-600' :
                                  currentStatus === 'absent' ? 'text-red-600' : ''
                                }`
                              }, {
                                'present': '출석',
                                'late': '지각',
                                'early': '조퇴',
                                'absent': '결석'
                              }[currentStatus] || '')
                            ])
                          ]);
                        })()
                      ])
                    ]),
                    
                    createElement('div', { className: 'flex gap-2 ml-4' }, [
                      createElement('button', {
                        key: 'edit',
                        onClick: () => setEditingStudent(student.id),
                        className: 'text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50 transition-colors',
                        title: '수정'
                      }, createElement(Edit, { size: 16 })),
                      createElement('button', {
                        key: 'delete',
                        onClick: () => handleDeleteStudent(student.id, student.name),
                        className: 'text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition-colors',
                        title: '삭제'
                      }, createElement(UserX, { size: 16 }))
                    ])
                  ])
              ])
            ),
            filteredStudents.length === 0 && createElement('div', { 
              key: 'no-students',
              className: 'p-8 text-center text-gray-500' 
            }, searchTerm ? '검색 결과가 없습니다.' : '등록된 학생이 없습니다.')
          ])
        ])
      ]),

      // 계속해서 시간표 관리와 출석 관리 화면도 구현하겠습니다...
      // 시간표 관리 화면
      currentView === 'schedule' && createElement('div', { 
        key: 'schedule-view',
        className: 'space-y-6' 
      }, [
        createElement('div', { className: 'flex justify-between items-center' }, [
          createElement('h2', { className: 'text-xl font-semibold text-gray-800' }, '시간표 관리'),
          createElement('div', { className: 'text-sm text-gray-600' }, [
            `총 ${Object.values(schedule).flat().length}개 수업`
          ])
        ]),

        createElement('div', { className: 'grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6' }, 
          weekDays.map((day, dayIndex) => 
            createElement('div', { 
              key: dayIndex, 
              className: 'bg-white rounded-lg shadow-md overflow-hidden' 
            }, [
              createElement('div', { 
                className: 'p-4 bg-gradient-to-r from-gray-50 to-gray-100 border-b' 
              }, [
                createElement('h3', { 
                  className: 'text-lg font-medium text-gray-800 flex items-center gap-2' 
                }, [
                  createElement(Calendar, { key: 'icon', size: 18 }),
                  day,
                  createElement('span', { 
                    key: 'count',
                    className: 'text-sm text-gray-500 ml-auto' 
                  }, `(${(schedule[dayIndex] || []).length}개 수업)`)
                ])
              ]),
              createElement('div', { className: 'p-4 space-y-3' }, [
                // 기존 수업 목록
                ...(schedule[dayIndex] || []).map(classItem => 
                  createElement('div', { 
                    key: classItem.id,
                    className: 'bg-gradient-to-r from-blue-50 to-indigo-50 p-3 rounded-lg border-l-4 border-blue-500' 
                  }, [
                    createElement('div', { className: 'flex justify-between items-start' }, [
                      createElement('div', { className: 'flex-1' }, [
                        createElement('div', { 
                          className: 'font-medium text-blue-900 mb-1' 
                        }, classItem.subject),
                        createElement('div', { 
                          className: 'text-sm text-blue-700 flex items-center gap-1' 
                        }, [
                          createElement(Clock, { key: 'icon', size: 14 }),
                          `${classItem.startTime} - ${classItem.endTime}`
                        ])
                      ]),
                      createElement('button', {
                        key: 'delete',
                        onClick: () => handleDeleteClass(dayIndex, classItem.id, classItem.subject),
                        className: 'text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors',
                        title: '수업 삭제'
                      }, createElement(X, { size: 14 }))
                    ])
                  ])
                ),

                // 수업 추가 폼
                editingSchedule === dayIndex ? 
                  createElement('div', { 
                    className: 'space-y-3 border-2 border-dashed border-gray-300 p-4 rounded-lg bg-gray-50' 
                  }, [
                    createElement('div', { 
                      className: 'text-sm font-medium text-gray-700 mb-2' 
                    }, '새 수업 추가'),
                    createElement('div', { className: 'grid grid-cols-2 gap-2' }, [
                      createElement('div', { key: 'start-time' }, [
                        createElement('label', { 
                          className: 'block text-xs text-gray-600 mb-1' 
                        }, '시작 시간'),
                        createElement('input', {
                          type: 'time',
                          value: newClasses[dayIndex].startTime,
                          onChange: (e) => setNewClasses(prev => ({
                            ...prev,
                            [dayIndex]: { ...prev[dayIndex], startTime: e.target.value }
                          })),
                          className: 'w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                      })
                    ]),
                    createElement('div', { className: 'flex gap-2 pt-2' }, [
                      createElement('button', {
                        key: 'add',
                        onClick: () => addClass(dayIndex),
                        className: 'bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 transition-colors flex items-center gap-1'
                      }, [
                        createElement(Plus, { key: 'icon', size: 12 }),
                        '추가'
                      ]),
                      createElement('button', {
                        key: 'cancel',
                        onClick: () => setEditingSchedule(null),
                        className: 'bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600 transition-colors'
                      }, '취소')
                    ])
                  ]) :
                  createElement('button', {
                    key: 'add-class',
                    onClick: () => setEditingSchedule(dayIndex),
                    className: 'w-full border-2 border-dashed border-gray-300 p-4 rounded-lg text-gray-500 hover:border-gray-400 hover:text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-2 transition-colors'
                  }, [
                    createElement(Plus, { key: 'icon', size: 16 }),
                    '수업 추가'
                  ])
              ])
            ])
          )
        )
      ]),

      // 출석 관리 화면
      currentView === 'attendance' && createElement('div', { 
        key: 'attendance-view',
        className: 'space-y-6' 
      }, [
        createElement('div', { 
          className: 'flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4' 
        }, [
          createElement('h2', { className: 'text-xl font-semibold text-gray-800' }, '출석 관리'),
          createElement('div', { className: 'flex items-center gap-2' }, [
            createElement('button', {
              key: 'prev-month',
              onClick: () => {
                const newDate = new Date(currentDate);
                newDate.setMonth(newDate.getMonth() - 1);
                setCurrentDate(newDate);
              },
              className: 'px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors'
            }, '←'),
            createElement('span', { 
              className: 'px-4 py-2 font-medium text-gray-700 min-w-[120px] text-center' 
            }, `${currentDate.getFullYear()}년 ${currentDate.getMonth() + 1}월`),
            createElement('button', {
              key: 'next-month',
              onClick: () => {
                const newDate = new Date(currentDate);
                newDate.setMonth(newDate.getMonth() + 1);
                setCurrentDate(newDate);
              },
              className: 'px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors'
            }, '→')
          ])
        ]),

        // 출석 캘린더
        createElement('div', { 
          className: 'bg-white rounded-lg shadow-md overflow-hidden' 
        }, [
          createElement('div', { className: 'grid grid-cols-7 bg-gradient-to-r from-gray-50 to-gray-100' }, 
            ['일', '월', '화', '수', '목', '금', '토'].map((day, index) => 
              createElement('div', { 
                key: day,
                className: `p-3 text-center font-medium border-r border-gray-200 ${
                  index === 0 ? 'text-red-600' : index === 6 ? 'text-blue-600' : 'text-gray-700'
                }`
              }, day)
            )
          ),
          createElement('div', { className: 'grid grid-cols-7' }, 
            getCalendarDays().map((date, index) => {
              const isCurrentMonth = date.getMonth() === currentDate.getMonth();
              const isToday = formatDate(date) === formatDate(new Date());
              const dayOfWeek = date.getDay();
              const hasClasses = (schedule[dayOfWeek] || []).length > 0;
              
              // 해당 날짜의 출석 통계
              const dateStr = formatDate(date);
              const dayAttendance = attendance[dateStr] || {};
              const attendanceStats = {
                present: 0,
                late: 0,
                early: 0,
                absent: 0
              };
              
              Object.values(dayAttendance).forEach(status => {
                if (attendanceStats[status] !== undefined) {
                  attendanceStats[status]++;
                }
              });

              return createElement('div', {
                key: index,
                className: `min-h-[120px] p-2 border-r border-b border-gray-200 ${
                  isCurrentMonth ? 'bg-white' : 'bg-gray-50'
                } ${isToday ? 'bg-blue-50 border-blue-300' : ''}`
              }, [
                createElement('div', { 
                  className: `text-sm mb-2 font-medium ${
                    isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                  } ${isToday ? 'text-blue-600' : ''} ${
                    dayOfWeek === 0 ? 'text-red-500' : dayOfWeek === 6 ? 'text-blue-500' : ''
                  }`
                }, [
                  date.getDate(),
                  isToday && createElement('span', { 
                    key: 'today',
                    className: 'ml-1 text-xs' 
                  }, '오늘')
                ]),
                
                hasClasses && isCurrentMonth && createElement('div', { 
                  className: 'space-y-1' 
                }, [
                  // 결석 학생수만 표시
                  attendanceStats.absent > 0 && createElement('div', {
                    key: 'absent',
                    className: 'text-xs px-1 py-0.5 rounded cursor-pointer bg-red-100 text-red-800 hover:opacity-80 transition-opacity',
                    onClick: () => {
                      const studentNames = students
                        .filter(student => dayAttendance[student.id] === 'absent')
                        .map(student => student.name);
                      if (studentNames.length > 0) {
                        showAttendanceDetails(date, 'absent', studentNames);
                      }
                    },
                    title: `결석 ${attendanceStats.absent}명 - 클릭하면 상세 정보를 볼 수 있습니다`
                  }, `결석 ${attendanceStats.absent}`)
                ])
              ]);
            })
          )
        ]),

        // 오늘 출석 체크
        (() => {
          const today = new Date();
          const todayStudents = getTodayStudents();

          if (todayStudents.length > 0) {
            return createElement('div', { 
              key: 'today-attendance',
              className: 'bg-white rounded-lg shadow-md' 
            }, [
              createElement('div', { 
                className: 'p-4 border-b bg-gradient-to-r from-green-50 to-blue-50' 
              }, [
                createElement('h3', { 
                  className: 'text-lg font-medium flex items-center gap-2' 
                }, [
                  createElement(Check, { key: 'icon', size: 18, className: 'text-green-600' }),
                  '오늘 출석 체크'
                ]),
                createElement('div', { className: 'text-sm text-gray-600 mt-1' }, [
                  today.toLocaleDateString('ko-KR', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric',
                    weekday: 'long'
                  }),
                  ` • ${todayStudents.length}명의 학생`
                ])
              ]),
              createElement('div', { className: 'divide-y' }, 
                todayStudents.map(student => {
                  const classInfo = getStudentSchedule(student.subject, today.getDay());
                  const currentStatus = getAttendanceStatus(student.id, today);
                  
                  return createElement('div', { 
                    key: student.id,
                    className: 'p-4 hover:bg-gray-50 transition-colors' 
                  }, [
                    createElement('div', { className: 'flex items-center justify-between' }, [
                      createElement('div', { className: 'flex items-center gap-3' }, [
                        createElement('div', { 
                          className: 'w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-medium' 
                        }, student.name.charAt(0)),
                        createElement('div', {}, [
                          createElement('div', { 
                            className: 'font-medium text-gray-900' 
                          }, student.name),
                          createElement('div', { 
                            className: 'text-sm text-gray-600' 
                          }, student.subject),
                          createElement('div', { 
                            className: 'text-xs text-gray-500 flex items-center gap-1' 
                          }, [
                            createElement(Clock, { key: 'icon', size: 12 }),
                            `${classInfo?.startTime} - ${classInfo?.endTime}`
                          ])
                        ])
                      ]),
                      createElement('div', { className: 'flex gap-2' }, [
                        { status: 'present', label: '출석', color: 'green' },
                        { status: 'late', label: '지각', color: 'yellow' },
                        { status: 'early', label: '조퇴', color: 'orange' },
                        { status: 'absent', label: '결석', color: 'red' }
                      ].map(({ status, label, color }) => 
                        createElement('button', {
                          key: status,
                          onClick: () => setAttendanceStatus(student.id, today, status),
                          className: `px-3 py-1 rounded-lg text-sm border transition-all ${
                            currentStatus === status
                              ? `bg-${color}-500 text-white border-${color}-500 shadow-md`
                              : `text-${color}-600 border-${color}-300 hover:bg-${color}-50`
                          }`
                        }, [
                          currentStatus === status && createElement(Check, { 
                            key: 'check',
                            size: 14, 
                            className: 'inline mr-1' 
                          }),
                          label
                        ])
                      ))
                    ])
                  ]);
                })
              )
            ]);
          }
          
          return createElement('div', { 
            key: 'no-classes-today',
            className: 'bg-white rounded-lg shadow-md p-8 text-center' 
          }, [
            createElement('div', { className: 'text-gray-500' }, [
              createElement(Calendar, { 
                key: 'icon',
                size: 48, 
                className: 'mx-auto mb-4 text-gray-300' 
              }),
              createElement('h3', { 
                className: 'text-lg font-medium mb-2' 
              }, '오늘은 수업이 없습니다'),
              createElement('p', { className: 'text-sm' }, '편안한 하루 되세요! ✨')
            ])
          ]);
        })()
      ])
    ]),

    // 저장 허용 요청 모달
    showStorageRequest && createElement('div', { 
      key: 'storage-modal',
      className: 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 modal-enter'
    }, [
      createElement('div', { className: 'bg-white p-6 rounded-lg shadow-xl max-w-md w-full' }, [
        createElement('div', { className: 'text-center mb-6' }, [
          createElement('div', { 
            className: 'w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4' 
          }, createElement('span', { className: 'text-3xl' }, '💾')),
          createElement('h3', { 
            className: 'text-lg font-medium mb-2' 
          }, '🎉 학원 출석 관리 시스템에 오신 것을 환영합니다!'),
          createElement('p', { className: 'text-gray-600 text-sm leading-relaxed' }, [
            '원활한 사용을 위해 데이터 저장 기능을 설정해주세요.',
            createElement('br', { key: 'br1' }),
            createElement('strong', { key: 'strong' }, '허용하시면 학생 정보와 출석 기록이 스마트폰에 안전하게 보관됩니다.'),
            createElement('br', { key: 'br2' }),
            '거부하셔도 앱은 정상 사용 가능하지만, 앱을 닫으면 데이터가 사라집니다.'
          ])
        ]),
        createElement('div', { className: 'space-y-3' }, [
          createElement('button', {
            key: 'allow',
            onClick: (e) => {
              e.preventDefault();
              e.stopPropagation();
              requestStorage();
            },
            className: 'w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium active:bg-blue-700',
            type: 'button'
          }, '✅ 저장 허용하기'),
          createElement('button', {
            key: 'deny',
            onClick: (e) => {
              e.preventDefault();
              e.stopPropagation();
              denyStorage();
            },
            className: 'w-full bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 transition-colors active:bg-gray-500',
            type: 'button'
          }, '❌ 임시 사용하기')
        ]),
        createElement('p', { className: 'text-xs text-gray-500 mt-4 text-center' }, [
          '💡 권한 팝업이 나타나지 않으면:',
          createElement('br', { key: 'br' }),
          '브라우저 주소창 왼쪽 자물쇠 아이콘 → 사이트 설정 → 저장소 허용'
        ])
      ])
    ]),

    // 저장 상태 정보 모달
    showStorageInfo && createElement('div', { 
      key: 'storage-info-modal',
      className: 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 modal-enter'
    }, [
      createElement('div', { className: 'bg-white p-6 rounded-lg shadow-xl max-w-md w-full' }, [
        createElement('div', { className: 'flex items-center justify-between mb-4' }, [
          createElement('h3', { className: 'text-lg font-medium' }, '저장 상태'),
          createElement('button', {
            key: 'close',
            onClick: () => setShowStorageInfo(false),
            className: 'text-gray-400 hover:text-gray-600'
          }, createElement(X, { size: 20 }))
        ]),
        createElement('div', { className: 'space-y-4' }, [
          createElement('div', { 
            className: `p-4 rounded-lg ${
              storageEnabled 
                ? 'bg-green-50 border border-green-200' 
                : 'bg-yellow-50 border border-yellow-200'
            }`
          }, [
            createElement('div', { className: 'flex items-center gap-2 mb-2' }, [
              createElement('span', { className: 'text-lg' }, storageEnabled ? '💾' : '⚠️'),
              createElement('span', { className: 'font-medium' }, 
                storageEnabled ? '저장 활성화됨' : '임시 사용 중'
              )
            ]),
            createElement('p', { className: 'text-sm text-gray-600' }, 
              storageEnabled 
                ? '데이터가 스마트폰에 저장되어 앱을 닫아도 유지됩니다.'
                : '데이터가 저장되지 않아 앱을 닫으면 사라집니다.'
            )
          ]),
          
          createElement('div', { className: 'text-sm text-gray-600 space-y-2' }, [
            createElement('div', { 
              key: 'students',
              className: 'flex justify-between' 
            }, [
              createElement('span', {}, '등록된 학생:'),
              createElement('span', { className: 'font-medium' }, `${students.length}명`)
            ]),
            createElement('div', { 
              key: 'classes',
              className: 'flex justify-between' 
            }, [
              createElement('span', {}, '설정된 수업:'),
              createElement('span', { className: 'font-medium' }, 
                `${Object.values(schedule).flat().length}개`
              )
            ]),
            createElement('div', { 
              key: 'attendance',
              className: 'flex justify-between' 
            }, [
              createElement('span', {}, '출석 기록:'),
              createElement('span', { className: 'font-medium' }, 
                `${Object.keys(attendance).length}일`
              )
            ])
          ]),
          
          !storageEnabled && createElement('button', {
            key: 'enable-storage',
            onClick: () => {
              setShowStorageInfo(false);
              localStorage.removeItem('storage-decision');
              setShowStorageRequest(true);
            },
            className: 'w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors'
          }, '저장 기능 활성화')
        ])
      ])
    ]),

    // 삭제 확인 모달
    showDeleteConfirm && createElement('div', { 
      key: 'delete-modal',
      className: 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 modal-enter'
    }, [
      createElement('div', { className: 'bg-white p-6 rounded-lg shadow-xl max-w-md w-full' }, [
        createElement('div', { className: 'flex items-center gap-3 mb-4' }, [
          createElement('div', { 
            className: 'w-10 h-10 bg-red-100 rounded-full flex items-center justify-center' 
          }, createElement(AlertCircle, { className: 'text-red-500', size: 20 })),
          createElement('h3', { className: 'text-lg font-medium' }, '삭제 확인')
        ]),
        createElement('p', { className: 'text-gray-600 mb-6' }, deleteMessage),
        createElement('div', { className: 'flex gap-3 justify-end' }, [
          createElement('button', {
            key: 'cancel',
            onClick: cancelDelete,
            className: 'px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors'
          }, '취소'),
          createElement('button', {
            key: 'confirm',
            onClick: confirmDelete,
            className: 'px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors'
          }, '삭제')
        ])
      ])
    ]),

    // 출석 상세 정보 모달
    showAttendanceDetail && attendanceDetailData && createElement('div', { 
      key: 'attendance-detail-modal',
      className: 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 modal-enter'
    }, [
      createElement('div', { className: 'bg-white p-6 rounded-lg shadow-xl max-w-md w-full' }, [
        createElement('div', { className: 'flex items-center justify-between mb-4' }, [
          createElement('h3', { className: 'text-lg font-medium' }, '출석 상세 정보'),
          createElement('button', {
            key: 'close',
            onClick: () => setShowAttendanceDetail(false),
            className: 'text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100 transition-colors'
          }, createElement(X, { size: 20 }))
        ]),
        createElement('div', { className: 'space-y-4' }, [
          createElement('div', { key: 'date' }, [
            createElement('span', { 
              className: 'text-sm text-gray-500 block mb-1' 
            }, '날짜'),
            createElement('div', { 
              className: 'font-medium text-gray-900' 
            }, attendanceDetailData.date)
          ]),
          createElement('div', { key: 'status' }, [
            createElement('span', { 
              className: 'text-sm text-gray-500 block mb-1' 
            }, '상태'),
            createElement('div', { 
              className: 'font-medium text-gray-900' 
            }, attendanceDetailData.status)
          ]),
          createElement('div', { key: 'students' }, [
            createElement('span', { 
              className: 'text-sm text-gray-500 block mb-1' 
            }, `학생 (${attendanceDetailData.students.length}명)`),
            createElement('div', { className: 'space-y-2' }, 
              attendanceDetailData.students.map((name, index) => 
                createElement('div', { 
                  key: index,
                  className: 'bg-gray-50 px-3 py-2 rounded-lg flex items-center gap-2' 
                }, [
                  createElement('div', { 
                    className: 'w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium' 
                  }, name.charAt(0)),
                  name
                ])
              )
            )
          ])
        ])
      ])
    ])
  ]);
};

// 앱 마운트
window.addEventListener('DOMContentLoaded', () => {
  const root = createRoot(document.getElementById('app'));
  root.render(createElement(AcademyAttendanceApp));
});-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                        })
                      ]),
                      createElement('div', { key: 'end-time' }, [
                        createElement('label', { 
                          className: 'block text-xs text-gray-600 mb-1' 
                        }, '종료 시간'),
                        createElement('input', {
                          type: 'time',
                          value: newClasses[dayIndex].endTime,
                          onChange: (e) => setNewClasses(prev => ({
                            ...prev,
                            [dayIndex]: { ...prev[dayIndex], endTime: e.target.value }
                          })),
                          className: 'w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                        })
                      ])
                    ]),
                    createElement('div', { key: 'subject' }, [
                      createElement('label', { 
                        className: 'block text-xs text-gray-600 mb-1' 
                      }, '수업명'),
                      createElement('input', {
                        type: 'text',
                        placeholder: '예: 중1수학',
                        value: newClasses[dayIndex].subject,
                        onChange: (e) => setNewClasses(prev => ({
                          ...prev,
                          [dayIndex]: { ...prev[dayIndex], subject: e.target.value }
                        })),
                        className: 'w-full border border-gray-300 rounded px-2 py