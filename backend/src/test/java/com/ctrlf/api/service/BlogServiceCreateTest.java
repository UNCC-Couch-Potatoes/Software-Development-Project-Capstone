package com.ctrlf.api.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import com.ctrlf.api.dto.BlogRequest;
import com.ctrlf.api.entity.Blog;
import com.ctrlf.api.repository.BlogRepository;
import com.ctrlf.api.repository.CommentRepository;
import com.ctrlf.api.repository.CommentThreadRepository;

class BlogServiceCreateTest {
    private final BlogRepository blogs = mock(BlogRepository.class);
    private final NotificationService notifications = mock(NotificationService.class);
    private final BlogService service = new BlogService(blogs, mock(CommentRepository.class),
            mock(CommentThreadRepository.class), notifications);

    @Test
    void notifiesFollowersAndUsesSessionUserAsAuthor() {
        when(blogs.save(any(Blog.class))).thenAnswer(inv -> inv.getArgument(0));
        // body.userId is deliberately different from the session user: the session must win
        BlogRequest body = new BlogRequest(null, "Devlog", "Week one", Instant.now(), null, null, null, 99L);

        service.create(5L, body);

        ArgumentCaptor<Blog> saved = ArgumentCaptor.forClass(Blog.class);
        verify(blogs).save(saved.capture());
        assertEquals(5L, saved.getValue().getUserId());
        verify(notifications).postPublished(5L, "Devlog", "/blogs");
    }
}