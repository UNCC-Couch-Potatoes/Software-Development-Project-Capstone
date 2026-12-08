package com.ctrlf.api.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "Blogs")
public class Blog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "BlogId")
    private Long blogId;

    @Column(name = "BlogTitle", nullable = false, length = 100)
    private String blogTitle;

    @Column(name = "BlogContent", nullable = false, columnDefinition = "TEXT")
    private String blogContent;

    @Column(name = "DatePosted", nullable = false)
    private LocalDateTime datePosted;

    @Column(name = "Tags", nullable = false, length = 1000)
    private String tags;

    @Column(name = "Views", nullable = false)
    private int views;

    @Column(name = "Likes", nullable = false)
    private int likes;

    @Column(name = "Userid", nullable = false)
    private Long userId;

    protected Blog() {}

    public Blog(String blogTitle, String blogContent, LocalDateTime datePosted, String tags, int views, int likes, Long userId) {
        this.blogTitle = blogTitle;
        this.blogContent = blogContent;
        this.datePosted = datePosted;
        this.tags = tags;
        this.views = views;
        this.likes = likes;
        this.userId = userId;
    }

    public void update(String blogTitle, String blogContent, String tags) {
        this.blogTitle = blogTitle;
        this.blogContent = blogContent;
        this.tags = tags;
    }

    public Long getBlogId() { return blogId; }
    public String getBlogTitle() { return blogTitle; }
    public String getBlogContent() { return blogContent; }
    public LocalDateTime getDatePosted() {return datePosted;}
    public String getTags() { return tags; }
    public int getViews() { return views; }
    public int getLikes() { return likes; }
    public Long getUserId() { return userId; }
}