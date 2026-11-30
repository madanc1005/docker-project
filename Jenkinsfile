
pipeline {
    agent any

    environment {
        COMPOSE_FILE = 'docker-compose.yml'
        APP_URL = 'http://localhost:8080'
    }

    stages {

        // 1. Checkout source code
        stage('Checkout') {
            steps {
                echo 'Pulling application source code...'
                checkout scm
            }
        }

        // 2. Validate Docker Compose
        stage('Validate Docker Compose') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'ecommerce-db-credentials',
                        usernameVariable: 'DB_USER',
                        passwordVariable: 'DB_PASSWORD'
                    ),
                    string(
                        credentialsId: 'ecommerce-mysql-root-password',
                        variable: 'MYSQL_ROOT_PASSWORD'
                    )
                ]) {
                    sh '''
                        set -eu

                        echo "Validating Docker Compose configuration..."

                        docker compose -f "$COMPOSE_FILE" config --quiet

                        echo "Docker Compose configuration is valid!"
                    '''
                }
            }
        }

        // 3. Build Docker images
        stage('Build Docker Images') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'ecommerce-db-credentials',
                        usernameVariable: 'DB_USER',
                        passwordVariable: 'DB_PASSWORD'
                    ),
                    string(
                        credentialsId: 'ecommerce-mysql-root-password',
                        variable: 'MYSQL_ROOT_PASSWORD'
                    )
                ]) {
                    sh '''
                        set -eu

                        echo "Building frontend and backend images..."

                        docker compose -f "$COMPOSE_FILE" build

                        echo "Docker images built successfully!"
                    '''
                }
            }
        }

        // 4. Deploy application
        stage('Deploy Application') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'ecommerce-db-credentials',
                        usernameVariable: 'DB_USER',
                        passwordVariable: 'DB_PASSWORD'
                    ),
                    string(
                        credentialsId: 'ecommerce-mysql-root-password',
                        variable: 'MYSQL_ROOT_PASSWORD'
                    )
                ]) {
                    sh '''
                        set -eu

                        echo "Starting application..."

                        docker compose -f "$COMPOSE_FILE" up -d --remove-orphans

                        echo "Application deployment command completed!"
                    '''
                }
            }
        }

        // 5. Verify deployment
        stage('Verify Deployment') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'ecommerce-db-credentials',
                        usernameVariable: 'DB_USER',
                        passwordVariable: 'DB_PASSWORD'
                    ),
                    string(
                        credentialsId: 'ecommerce-mysql-root-password',
                        variable: 'MYSQL_ROOT_PASSWORD'
                    )
                ]) {
                    sh '''
                        set -eu

                        echo "Checking Jenkins credentials..."

                        test -n "$DB_USER"
                        test -n "$DB_PASSWORD"
                        test -n "$MYSQL_ROOT_PASSWORD"

                        echo "All required credentials are available!"

                        echo "Checking frontend health..."

                        for i in $(seq 1 30); do

                            if curl -fsS "$APP_URL" > /dev/null; then
                                echo "Frontend is responding successfully!"
                                break
                            fi

                            if [ "$i" -eq 30 ]; then
                                echo "Frontend did not become ready!"

                                docker ps -a \
                                  --filter label=com.docker.compose.project=ecommerce-platform

                                exit 1
                            fi

                            echo "Waiting for frontend..."
                            sleep 10
                        done

                        echo "Checking Docker container status..."

                        docker ps -a \
                          --filter label=com.docker.compose.project=ecommerce-platform \
                          --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"

                        echo "Deployment verification completed!"
                    '''
                }
            }
        }
    }

    // 6. Post-build actions
    post {

        success {
            echo 'Application deployed successfully!'

            emailext(
                subject: "SUCCESS: ${JOB_NAME} - Build #${BUILD_NUMBER}",
                body: """
                    <h2>Deployment Successful!</h2>
                    <p>Project: ${JOB_NAME}</p>
                    <p>Build: ${BUILD_NUMBER}</p>
                    <p>Application URL: ${APP_URL}</p>
                    <p>Jenkins: <a href="${BUILD_URL}">View Build</a></p>
                """,
                to: 'madanc1005@gmail.com, madangowda1326@gmail.com'
            )
        }

        failure {
            echo 'Build or deployment failed!'

            emailext(
                subject: "FAILED: ${JOB_NAME} - Build #${BUILD_NUMBER}",
                body: """
                    <h2>Deployment Failed!</h2>
                    <p>Project: ${JOB_NAME}</p>
                    <p>Build: ${BUILD_NUMBER}</p>
                    <p>Check the Jenkins console output:</p>
                    <a href="${BUILD_URL}">View Build Logs</a>
                """,
                to: 'madanc1005@gmail.com, madangowda1326@gmail.com'
            )
        }

        always {
            echo 'Jenkins pipeline execution completed.'
        }
    }
}

