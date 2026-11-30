
pipeline {
    agent any

    environment {
        COMPOSE_FILE = 'docker-compose.yml'
        APP_URL = 'http://localhost:8080'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Pulling application source code...'
                checkout scm
            }
        }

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
                    sh 'docker compose -f $COMPOSE_FILE config --quiet'
                }
            }
        }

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
                        echo "Building frontend and backend images..."
                        docker compose -f $COMPOSE_FILE build
                    '''
                }
            }
        }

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
                        echo "Starting application..."
                        docker compose -f $COMPOSE_FILE up -d --remove-orphans
                    '''
                }
            }
        }

        stage('Verify Deployment') {
            steps {
                sh '''
                    echo "Checking application health..."

                    for i in $(seq 1 30); do
                        if curl -fsS "$APP_URL" > /dev/null; then
                            echo "Frontend is responding successfully!"
                            break
                        fi

                        if [ "$i" -eq 30 ]; then
                            echo "Application did not become ready!"
                            docker compose -f $COMPOSE_FILE ps
                            exit 1
                        fi

                        echo "Waiting for application..."
                        sleep 10
                    done

                    docker compose -f $COMPOSE_FILE ps
                '''
            }
        }
    }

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
<<<<<<< HEAD
    }
=======
}
>>>>>>> df31baf (Test automatic Jenkins trigger)
