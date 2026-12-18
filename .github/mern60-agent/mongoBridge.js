import mongoose from 'mongoose';

const User =
  mongoose.models.User ||
  mongoose.model(
    'User',
    new mongoose.Schema(
      {
        name: String,
        email: String
      },
      { timestamps: true }
    )
  );

const Challenge =
  mongoose.models.Challenge ||
  mongoose.model(
    'Challenge',
    new mongoose.Schema(
      {
        userId: mongoose.Schema.Types.ObjectId,
        startDate: Date,
        endDate: Date,
        durationDays: Number,
        currentDay: Number,
        status: String,
        completedDaysCount: Number
      },
      { timestamps: true }
    )
  );

const DailyTask =
  mongoose.models.DailyTask ||
  mongoose.model(
    'DailyTask',
    new mongoose.Schema(
      {
        challengeId: mongoose.Schema.Types.ObjectId,
        userId: mongoose.Schema.Types.ObjectId,
        dayNumber: Number,
        phase: String,
        technology: String,
        topic: String,
        difficulty: String,
        learningObjectives: [String],
        explanation: String,
        codingAssignment: String,
        expectedOutput: String,
        testingInstructions: String,
        completionCriteria: String,
        targetFolder: String,
        status: String,
        completedAt: Date,
        commitSha: String,
        commitUrl: String,
        commitMessage: String,
        completedBy: String
      },
      { timestamps: true }
    )
  );

const GitHubRepository =
  mongoose.models.GitHubRepository ||
  mongoose.model(
    'GitHubRepository',
    new mongoose.Schema(
      {
        userId: mongoose.Schema.Types.ObjectId,
        fullName: String,
        isConnected: Boolean
      },
      { timestamps: true }
    )
  );

const AutomationSettings =
  mongoose.models.AutomationSettings ||
  mongoose.model(
    'AutomationSettings',
    new mongoose.Schema(
      {
        userId: mongoose.Schema.Types.ObjectId,
        challengeId: mongoose.Schema.Types.ObjectId,
        selectedRepoId: mongoose.Schema.Types.ObjectId,
        targetBranch: String,
        commitMode: String,
        enabled: Boolean,
        startDate: Date,
        durationDays: Number,
        executionTime: String,
        timezone: String,
        aiModel: String,
        maxRetries: Number,
        lastExecutionAt: Date,
        lastSuccessAt: Date,
        lastFailureAt: Date,
        nextScheduledAt: Date
      },
      { timestamps: true }
    )
  );

const ExecutionLog =
  mongoose.models.ExecutionLog ||
  mongoose.model(
    'ExecutionLog',
    new mongoose.Schema(
      {
        userId: mongoose.Schema.Types.ObjectId,
        challengeId: mongoose.Schema.Types.ObjectId,
        dayNumber: Number,
        runDateKey: String,
        triggerType: String,
        status: String,
        lockActive: Boolean,
        branch: String,
        commitSha: String,
        commitMessage: String,
        commitUrl: String,
        filesModified: [String],
        testPassed: Boolean,
        buildPassed: Boolean,
        lintPassed: Boolean,
        aiModel: String,
        steps: [
          {
            name: String,
            status: String,
            detail: String,
            timestamp: { type: Date, default: Date.now }
          }
        ],
        errorMessage: String,
        failureLog: String,
        durationMs: Number,
        startedAt: { type: Date, default: Date.now },
        finishedAt: Date
      },
      { timestamps: true }
    )
  );

const CommitRecord =
  mongoose.models.CommitRecord ||
  mongoose.model(
    'CommitRecord',
    new mongoose.Schema(
      {
        userId: mongoose.Schema.Types.ObjectId,
        repoId: mongoose.Schema.Types.ObjectId,
        dayNumber: Number,
        sha: String,
        message: String,
        committedAt: Date,
        branch: String,
        htmlUrl: String,
        filesChanged: [String],
        source: String
      },
      { timestamps: true }
    )
  );

const TaskSubmission =
  mongoose.models.TaskSubmission ||
  mongoose.model(
    'TaskSubmission',
    new mongoose.Schema(
      {
        userId: mongoose.Schema.Types.ObjectId,
        challengeId: mongoose.Schema.Types.ObjectId,
        taskId: mongoose.Schema.Types.ObjectId,
        dayNumber: Number,
        source: String,
        files: [{ path: String, content: String }],
        validationStatus: String,
        testOutput: String,
        commitSha: String
      },
      { timestamps: true }
    )
  );

const ProgressReport =
  mongoose.models.ProgressReport ||
  mongoose.model(
    'ProgressReport',
    new mongoose.Schema(
      {
        userId: mongoose.Schema.Types.ObjectId,
        challengeId: mongoose.Schema.Types.ObjectId,
        reportType: String,
        periodKey: String,
        dayNumber: Number,
        summary: String,
        highlights: [String],
        actualCommitsCount: Number,
        completedTasksCount: Number,
        generatedByModel: String
      },
      { timestamps: true }
    )
  );

function getDateKeyIST(date = new Date(), timeZone = 'Asia/Kolkata') {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
}

function computeNext9AMIST() {
  const now = new Date();
  const dateKey = getDateKeyIST(now, 'Asia/Kolkata');
  const candidate = new Date(`${dateKey}T09:00:00+05:30`);
  if (candidate <= now) candidate.setUTCDate(candidate.getUTCDate() + 1);
  return candidate;
}

export async function fetchContextDirectMongo({ mongoUri, repoSlug, dayNumber, triggerType }) {
  await mongoose.connect(mongoUri);

  const repoFilter = repoSlug ? { fullName: repoSlug, isConnected: true } : { isConnected: true };
  const repoDoc = await GitHubRepository.findOne(repoFilter).lean();

  const settings = repoDoc
    ? await AutomationSettings.findOne({ selectedRepoId: repoDoc._id }).lean()
    : await AutomationSettings.findOne({ enabled: true }).lean();

  if (!settings) return { active: false, reason: 'no_automation_settings_found' };
  if (!settings.enabled) return { active: false, reason: 'automation_paused' };

  const challenge = await Challenge.findById(settings.challengeId).lean();
  if (!challenge || challenge.status !== 'active') {
    return { active: false, reason: 'challenge_not_active' };
  }

  const timeZone = settings.timezone || 'Asia/Kolkata';
  const runDateKey = getDateKeyIST(new Date(), timeZone);

  const alreadyExecutedToday = await ExecutionLog.findOne({
    challengeId: challenge._id,
    runDateKey,
    lockActive: true
  }).lean();

  if (alreadyExecutedToday && triggerType !== 'retry') {
    return {
      active: false,
      reason: 'already_executed_today',
      runDateKey,
      existingDay: alreadyExecutedToday.dayNumber
    };
  }

  const nextTask = dayNumber
    ? await DailyTask.findOne({ challengeId: challenge._id, dayNumber }).lean()
    : await DailyTask.findOne({
        challengeId: challenge._id,
        status: { $in: ['pending', 'failed', 'in_progress'] }
      })
        .sort({ dayNumber: 1 })
        .lean();

  if (!nextTask) return { active: false, reason: 'all_60_days_completed' };

  const dayLock = await ExecutionLog.findOne({
    challengeId: challenge._id,
    dayNumber: nextTask.dayNumber,
    lockActive: true
  }).lean();

  if (dayLock) {
    return { active: false, reason: 'day_already_completed', dayNumber: nextTask.dayNumber };
  }

  const ownerUser = await User.findById(settings.userId).select('name email').lean();

  return {
    active: true,
    userId: String(settings.userId),
    authorName: ownerUser?.name || 'Sudheer Kumar',
    authorEmail: ownerUser?.email || 'rsk205096@gmail.com',
    challengeId: String(challenge._id),
    runDateKey,
    settings: {
      aiModel: settings.aiModel,
      targetBranch: settings.targetBranch,
      commitMode: settings.commitMode,
      maxRetries: settings.maxRetries,
      timezone: timeZone
    },
    task: nextTask
  };
}

export async function saveReportDirectMongo(payload) {
  const lockActive = payload.status === 'success';
  const log = await ExecutionLog.create({
    userId: payload.userId,
    challengeId: payload.challengeId,
    dayNumber: payload.dayNumber,
    runDateKey: payload.runDateKey,
    triggerType: payload.triggerType,
    status: payload.status,
    lockActive,
    branch: payload.branch,
    commitSha: payload.commitSha || '',
    commitMessage: payload.commitMessage || '',
    commitUrl: payload.commitUrl || '',
    filesModified: payload.filesModified || [],
    testPassed: Boolean(payload.testPassed),
    buildPassed: Boolean(payload.buildPassed),
    lintPassed: Boolean(payload.lintPassed),
    aiModel: payload.aiModel || '',
    steps: payload.steps || [],
    errorMessage: payload.errorMessage || '',
    failureLog: payload.failureLog || '',
    durationMs: payload.durationMs || 0,
    finishedAt: new Date()
  });

  const settingsUpdate = {
    lastExecutionAt: new Date(),
    nextScheduledAt: computeNext9AMIST()
  };

  if (payload.status === 'success') {
    settingsUpdate.lastSuccessAt = new Date();
    const task = await DailyTask.findOneAndUpdate(
      { challengeId: payload.challengeId, dayNumber: payload.dayNumber },
      {
        $set: {
          status: 'completed',
          completedAt: new Date(),
          commitSha: payload.commitSha || '',
          commitUrl: payload.commitUrl || '',
          commitMessage: payload.commitMessage || '',
          completedBy: 'agent'
        }
      },
      { new: true }
    );

    if (task && Array.isArray(payload.generatedFiles) && payload.generatedFiles.length > 0) {
      await TaskSubmission.create({
        userId: payload.userId,
        challengeId: payload.challengeId,
        taskId: task._id,
        dayNumber: payload.dayNumber,
        source: 'agent',
        files: payload.generatedFiles,
        validationStatus: payload.testPassed && payload.buildPassed ? 'passed' : 'failed',
        testOutput: 'Verified by autonomous agent test & build gate.',
        commitSha: payload.commitSha || ''
      });
    }

    const repo = await GitHubRepository.findOne({ userId: payload.userId, isConnected: true });
    if (repo && payload.commitSha) {
      await CommitRecord.updateOne(
        { repoId: repo._id, sha: payload.commitSha },
        {
          $setOnInsert: {
            userId: payload.userId,
            repoId: repo._id,
            sha: payload.commitSha,
            source: 'automation'
          },
          $set: {
            dayNumber: payload.dayNumber,
            message: payload.commitMessage || '',
            committedAt: new Date(),
            branch: payload.branch || 'main',
            htmlUrl: payload.commitUrl || '',
            filesChanged: payload.filesModified || []
          }
        },
        { upsert: true }
      );
    }

    const [completedCount, commitsCount] = await Promise.all([
      DailyTask.countDocuments({ challengeId: payload.challengeId, status: 'completed' }),
      CommitRecord.countDocuments({ userId: payload.userId })
    ]);

    await Challenge.updateOne(
      { _id: payload.challengeId },
      {
        $set: {
          completedDaysCount: completedCount,
          currentDay: Math.min(60, payload.dayNumber + 1),
          ...(completedCount >= 60 ? { status: 'completed' } : {})
        }
      }
    );

    if (payload.summary) {
      const periodKey = `day-${String(payload.dayNumber).padStart(2, '0')}`;
      await ProgressReport.findOneAndUpdate(
        { challengeId: payload.challengeId, reportType: 'daily', periodKey },
        {
          $set: {
            userId: payload.userId,
            dayNumber: payload.dayNumber,
            summary: payload.summary,
            highlights: payload.highlights || [],
            actualCommitsCount: commitsCount,
            completedTasksCount: completedCount,
            generatedByModel: payload.aiModel || 'gemini-3.5-flash-lite'
          }
        },
        { upsert: true }
      );
    }
  } else if (payload.status === 'failed') {
    settingsUpdate.lastFailureAt = new Date();
    await DailyTask.updateOne(
      { challengeId: payload.challengeId, dayNumber: payload.dayNumber, status: { $ne: 'completed' } },
      { $set: { status: 'failed' } }
    );
  }

  await AutomationSettings.updateOne(
    { challengeId: payload.challengeId },
    { $set: settingsUpdate }
  );

  return log;
}

export async function closeDirectMongo() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
