export const environment = {
    production: false,
    apiUrl: 'http://localhost:8080/api',
    logConfig: () => {
        console.log('=== Environment Configuration ===');
        console.log('API URL:', 'http://localhost:8080/api');
        console.log('Production:', false);
    }
}; 