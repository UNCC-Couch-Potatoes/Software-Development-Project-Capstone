// package com.ctrlf.api.controller;

// import java.util.List;
// import java.util.Map;

// import org.springframework.http.HttpStatus;
// import org.springframework.http.ResponseEntity;
// import org.springframework.web.bind.annotation.DeleteMapping;
// import org.springframework.web.bind.annotation.GetMapping;
// import  org.springframework.web.bind.annotation.PathVariable;
// import org.springframework.web.bind.annotation.PostMapping;
// import org.springframework.web.bind.annotation.PutMapping;
// import org.springframework.web.bind.annotation.RequestBody;
// import org.springframework.web.bind.annotation.RequestMapping;
// import org.springframework.web.bind.annotation.ResponseStatus;
// import org.springframework.web.bind.annotation.RestController;
// import org.springframework.web.server.ResponseStatusException;

// import com.ctrlf.api.dto.BlogRequest;
// import com.ctrlf.api.dto.BlogLikesResponse;
// import com.ctrlf.api.repository.BlogLikesRepository;
// import com.ctrlf.api.service.BlogLikesService;

// import jakarta.servlet.http.HttpServletRequest;

// @RestController
// @RequestMapping("/api/blogLikes")
// public class BlogLikesController {
//     private final BlogLikesService service;
//     private final BlogLikesRepository blogLikesRepository;

//     public BlogLikesController(BlogLikesService service, BlogLikesRepository blogLikesRepository) {
//         this.service = service;
//         this.blogLikesRepository = blogLikesRepository;
//     }

//     // Same session check as the jobs and resources APIs
//     private Long currentUser(HttpServletRequest request) {
//         var session = request.getSession(false);
//         if (session == null || !(session.getAttribute("userId") instanceof Long userId)) {
//             throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in again.");
//         }
//         return userId;
//     }


//     //--GETTING--//
//     @GetMapping
//     public List<BlogLikesResponse> findAll() { return service.findAll(); }

//     // Blogs written by the logged-in user, newest first (used on the Profile page)
//     @GetMapping("/mine")
//     public List<Map<String, Object>> mine(HttpServletRequest request) {
//         //Return a List of Likes with the Id of the blogs the user liked
//         //Call repo to find likes by userId, create a list of like objects.
//     }

//     @GetMapping("/{id}")
//     public ResponseEntity<BlogLikesResponse> findById(@PathVariable Long id) {
//         //Returns likes found by blogId
//         //Call repo to find likes by blogId, create a list of like objects 
//     }

//     //--POSTING--//
//     @PostMapping("/{id}")
//     @ResponseStatus(HttpStatus.CREATED)
//     public BlogLikesResponse create(@RequestBody BlogRequest body, HttpServletRequest request) {
//         //Uses the id of the blog and the id of the user to create a new blog like.
//         return service.create(currentUser(request), body);
//     }

//     //--DELETING--//
//     @DeleteMapping("/{id}")
//     @ResponseStatus(HttpStatus.NO_CONTENT)
//     public void delete(@PathVariable Long id, HttpServletRequest request) {
//         //Runs the delete service request, using the blog id, returns nothing.
//         service.delete(id, currentUser(request));
//     }
// }