// package com.ctrlf.api.service;

// import java.time.LocalDateTime;
// import java.time.ZoneOffset;
// import java.util.List;
// import java.util.Optional;

// import org.springframework.http.HttpStatus;
// import org.springframework.stereotype.Service;
// import org.springframework.transaction.annotation.Transactional;
// import org.springframework.web.server.ResponseStatusException;

// import com.ctrlf.api.dto.BlogRequest;
// import com.ctrlf.api.dto.BlogResponse;
// import com.ctrlf.api.entity.Blog;
// import com.ctrlf.api.repository.BlogRepository;


// @Service
// public class BlogLikesService {
//     private final BlogRepository repository;
//     private final NotificationService notifications;

//     public BlogLikesService(BlogLikesRepository repository, NotificationService notifications) {
//         this.repository = repository;
//         this.notifications = notifications;
//     }

//     //TODO: Replace BlogResponse with BlogLikeResponse
//     public Optional<BlogResponse> findById(Long id) {
//         return repository.findById(id).map(BlogResponse::from);
//     }

//     //TODO: Replace BlogResponse with BlogLikeResponse
//     public List<BlogResponse> findAll() {
//         // Newest first, matching how the page adds new blogs to the top
//         return repository.findAll().stream()
//                 .sorted((a, b) -> b.getBlogId().compareTo(a.getBlogId()))
//                 .map(blog -> BlogResponse.from(blog))
//                 .toList();
//     }

//     //TODO: Replace Blog with Likes
//     public BlogResponse create(Long userId, BlogRequest body) {
//         //No likes currently as the feature does not work with current database.
//         Blog blog = new Blog();
//         Blog saved = repository.save(blog);
//         notifications.postPublished(userId, saved.getBlogTitle(), "/blogs");
//         return BlogResponse.from(saved);
//     }

//     // Deletes Blog Like from Repo
//     //TODO: Replace Blog with Like object
//     @Transactional
//     public void delete(Long id, Long userId) {
//         Blog blog = repository.findById(id).orElseThrow(() ->
//             new ResponseStatusException(HttpStatus.NOT_FOUND, "Blog not found."));
//         if (!userId.equals(blog.getUserId())) {
//             throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the person who posted this blog can delete it.");
//         }

//         /*!! These were causing errors as I beleive theres a lack of table in the database for likes. !!*/
//         //repository.deleteLikesByBlogId(id);
//         threadRepository.deleteByBlogId(id);
//         commentRepository.deleteByBlogId(id);
//         repository.delete(blog);
//     }
// }