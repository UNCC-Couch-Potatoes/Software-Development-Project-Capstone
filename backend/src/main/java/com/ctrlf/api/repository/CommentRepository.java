package com.ctrlf.api.repository;

import java.util.List;

import com.ctrlf.api.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    @Modifying
    @Query("delete from Comment c where c.blogId = :blogId")
    void deleteByBlogId(@Param("blogId") Long blogId);
    
    @Query(value = "SELECT * FROM Comments WHERE blogId = :blogId", nativeQuery = true)
    List<Comment> getByBlogId(@Param("blogId") long blogId);

}