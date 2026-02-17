// 1. Create the AngularJS Module
const app = angular.module('crudApp', []);

// 2. Create a Service to handle API calls
app.factory('PostService', ['$http', function($http) {
    const apiUrl = 'https://jsonplaceholder.typicode.com/posts';
    const service = {};

    // READ ALL posts
    service.getPosts = function() {
        return $http.get(apiUrl);
    };
    
    // READ a SINGLE post by ID (for editing)
    service.getPost = function(id) {
        return $http.get(`${apiUrl}/${id}`);
    };

    // CREATE a new post
    service.createPost = function(postData) {
        return $http.post(apiUrl, postData);
    };

    // UPDATE an existing post
    service.updatePost = function(id, postData) {
        return $http.put(`${apiUrl}/${id}`, postData);
    };

    // DELETE a post
    service.deletePost = function(id) {
        return $http.delete(`${apiUrl}/${id}`);
    };

    return service;
}]);

// 3. Create the Controller to connect the view and the model
app.controller('PostController', ['$scope', 'PostService', function($scope, PostService) {

    // --- Scope variable initialization ---
    $scope.allPosts = []; // Will store the complete list from API
    $scope.posts = [];    // The list currently displayed in the view
    $scope.postData = {};
    $scope.loading = true;
    $scope.formVisible = false;
    $scope.editMode = false;
    $scope.allPostsShown = false; // Flag to track if all posts are shown

    // --- Functions ---

    // Function to load all posts from the API
    $scope.loadPosts = function() {
        $scope.loading = true;
        PostService.getPosts()
            .then(function(response) {
                $scope.allPosts = response.data; // Store the full list
                if ($scope.allPostsShown) {
                    $scope.posts = $scope.allPosts;
                } else {
                    $scope.posts = $scope.allPosts.slice(0, 10);
                }
            })
            .catch(function() {
                alert('Error fetching posts!');
            })
            .finally(function() {
                $scope.loading = false;
            });
    };

    // Function to show all posts when the button is clicked
    $scope.showAllPosts = function() {
        $scope.allPostsShown = true;
        $scope.posts = $scope.allPosts;
    };
    
    // Function to show the initial limited list of posts
    $scope.showLessPosts = function() {
        $scope.allPostsShown = false;
        $scope.posts = $scope.allPosts.slice(0, 10);
    };

    // --- CORRECTED FUNCTION ---
    // Function to handle saving a post (Create or Update)
    $scope.savePost = function() {
        $scope.loading = true;

        const refreshView = () => {
            if ($scope.allPostsShown) {
                $scope.posts = $scope.allPosts;
            } else {
                $scope.posts = $scope.allPosts.slice(0, 10);
            }
            $scope.resetForm();
        };
        
        if ($scope.editMode) {
            // --- EDIT LOGIC ---
            const updatedPost = angular.copy($scope.postData);
            const index = $scope.allPosts.findIndex(p => p.id === updatedPost.id);

            // If it's a NEW post (ID > 100), just update it locally and skip the API call.
            if (updatedPost.id > 100) {
                if (index !== -1) {
                    $scope.allPosts[index] = updatedPost;
                }
                alert('Post updated successfully!');
                refreshView();
                $scope.loading = false;
            } else {
                // If it's an ORIGINAL post, call the API to simulate the update.
                PostService.updatePost(updatedPost.id, updatedPost)
                    .then(function(response) {
                        if (index !== -1) {
                            $scope.allPosts[index] = response.data;
                        }
                        alert('Post updated successfully!');
                        refreshView();
                    })
                    .catch(function() {
                        alert('An error occurred while updating the post.');
                    })
                    .finally(function() {
                        $scope.loading = false;
                    });
            }
        } else {
            // --- CREATE LOGIC ---
            PostService.createPost($scope.postData)
                .then(function(response) {
                    $scope.allPosts.unshift(response.data);
                    alert('Post created successfully!');
                    refreshView();
                })
                .catch(function() {
                    alert('An error occurred while creating the post.');
                })
                .finally(function() {
                    $scope.loading = false;
                });
        }
    };

    // Function to prepare the form for editing a post
    $scope.editPost = function(post) {
        if (post.id > 100) {
            $scope.editMode = true;
            $scope.postData = angular.copy(post);
            $scope.formVisible = true;
        } else {
            $scope.loading = true;
            PostService.getPost(post.id)
                .then(function(response) {
                    $scope.editMode = true;
                    $scope.postData = response.data;
                    $scope.formVisible = true;
                })
                .catch(function() {
                    alert('Error fetching post details!');
                })
                .finally(function() {
                    $scope.loading = false;
                });
        }
    };

    // Function to delete a post
    $scope.deletePost = function(id) {
        if (confirm('Are you sure you want to delete this post?')) {
            $scope.loading = true;
            PostService.deletePost(id)
                .then(function() {
                    alert('Post deleted successfully!');
                    $scope.allPosts = $scope.allPosts.filter(p => p.id !== id);
                    if ($scope.allPostsShown) {
                        $scope.posts = $scope.allPosts;
                    } else {
                        $scope.posts = $scope.allPosts.slice(0, 10);
                    }
                })
                .catch(function() {
                    alert('An error occurred while deleting the post.');
                })
                .finally(function() {
                    $scope.loading = false;
                });
        }
    };

    // Function to toggle the visibility of the create/edit form
    $scope.toggleForm = function() {
        if ($scope.formVisible) {
            $scope.resetForm();
        } else {
            $scope.editMode = false;
            $scope.postData = {};
            $scope.formVisible = true;
        }
    };
    
    // Function to clear only the form fields
    $scope.clearFormFields = function() {
        $scope.postData = {};
        if ($scope.postForm) {
            $scope.postForm.$setPristine();
            $scope.postForm.$setUntouched();
        }
    };
    
    // Function to fully reset and close the form
    $scope.resetForm = function() {
        $scope.clearFormFields();
        $scope.editMode = false;
        $scope.formVisible = false;
    };
    
    // --- Initial load ---
    $scope.loadPosts();
}]);