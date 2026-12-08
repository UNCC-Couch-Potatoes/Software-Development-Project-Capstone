package com.ctrlf.api.dto;

public record CommentRequest(Long commentId, String commentContent, Integer likes, Long userId, Long blogId) {}