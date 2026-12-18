import {
  createIssue,
  getIssueById,
  updateIssue,
  deleteIssue,
  listIssues,
  getDashboardStats,
} from "../services/issue.service.js";

function handleIssueError(error, res, next) {
  if (error.status === 404) {
    return res.status(404).json({
      success: false,
      message: "Issue not found",
    });
  }

  next(error);
}

// CREATE ISSUE

export async function create(req, res, next) {
  try {
    const issue = await createIssue(
      req.user.id,
      req.validated.body
    );

    return res.status(201).json({
      success: true,
      message: "Issue created successfully",
      data: issue,
    });
  } catch (error) {
    return handleIssueError(error, res, next);
  }
}

// LIST ISSUES

export async function list(req, res, next) {
  try {
    const result = await listIssues(
      req.user.id,
      req.validated.query
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleIssueError(error, res, next);
  }
}

// GET SINGLE ISSUE

export async function getById(req, res, next) {
  try {
    const issue = await getIssueById(
      req.user.id,
      req.validated.params.issueId
    );

    return res.status(200).json({
      success: true,
      data: issue,
    });
  } catch (error) {
    return handleIssueError(error, res, next);
  }
}

// UPDATE ISSUE

export async function update(req, res, next) {
  try {
    const issue = await updateIssue(
      req.user.id,
      req.validated.params.issueId,
      req.validated.body
    );

    return res.status(200).json({
      success: true,
      message: "Issue updated successfully",
      data: issue,
    });
  } catch (error) {
    return handleIssueError(error, res, next);
  }
}

// DELETE ISSUE

export async function remove(req, res, next) {
  try {
    const result = await deleteIssue(
      req.user.id,
      req.validated.params.issueId
    );

    return res.status(200).json({
      success: true,
      message: "Issue deleted successfully",
      data: result,
    });
  } catch (error) {
    return handleIssueError(error, res, next);
  }
}

// DASHBOARD STATISTICS

export async function dashboardStats(req, res, next) {
  try {
    const stats = await getDashboardStats(req.user.id);

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    return handleIssueError(error, res, next);
  }
}