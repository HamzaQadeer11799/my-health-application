#!/bin/bash
AWSREGION=eu-west-1
ECS_CLUSTER=Internal-healthapp-revamp
SERVICE_NAME=Internal-healthapp-revamp-service
TASK_DEFINITION=Internal-healthapp-revamp-TD


 # Populating New Task Definition JSON File with new parameters
    echo -e "\r\n*** stag-nest ***\r\n"
    echo -e "\r\n*** stag-nest: Populating New Task Definition JSON File with new parameters ***"
NEW_TASK_DEFINITION=$(echo `cat<<EOF
{
        "containerDefinitions": [{
                        "logConfiguration": {
                                "logDriver": "awslogs",
                                "options": {
                                        "awslogs-group": "/ecs/Internal-healthapp-revamp",
                                        "awslogs-region": "eu-west-1",
                                        "awslogs-stream-prefix": "ecs"
                                }
                        },
                        "portMappings": [
                            {
                                "hostPort": 3001,
                                "protocol": "tcp",
                                "containerPort": 3001
                            }
                        ],
                        "memoryReservation": 1020,
                        "image": "137559881234.dkr.ecr.eu-west-1.amazonaws.com/internal-healthapp-revamp:$BUILD_NUMBER",
                        "name": "internal-healthapp-revamp"
                }
        ],
        "family": "Internal-healthapp-revamp-TD"
}
EOF`
)

    echo -e "${NEW_TASK_DEFINITION}\r\n"
    # echo $NEW_TASK_DEFINITION | jq . > NewTaskDefinitionJSON.JSON
    # Registering New Task Definition
    echo -e "\r\n*** Stage-nestjs: Registering New Task Definition ***"
    NEW_TASK_INFO=$(aws ecs register-task-definition --region ${AWSREGION} --cli-input-json "$NEW_TASK_DEFINITION")
    echo -e "${NEW_TASK_INFO}\r\n"
    #echo $NEW_TASK_INFO | jq .
    # Getting the Version of the New Task Definition
    echo -e "\r\n*** Stage-nestjs: Getting the Version of the New Task Definition ***"
    NEW_REVISION=$(echo $NEW_TASK_INFO | jq '.taskDefinition.revision')
    #echo $NEW_REVISION
    echo -e "${NEW_REVISION}\r\n"
    # Updating the Service with the New Task Definition
    echo -e "\r\n*** Stage-nestjs: Updating the Service with the New Task Definition ***"
    aws ecs update-service --cluster ${ECS_CLUSTER} --region ${AWSREGION} --service ${SERVICE_NAME} --task-definition ${TASK_DEFINITION}:${NEW_REVISION}
    echo ""
    # Force Deployment of New Task Definition with the running Service
    echo -e "\r\n*** Stage-nestjs: Force Deployment of New Task Definition with the running Service ***"
    aws ecs update-service --cluster ${ECS_CLUSTER} --region ${AWSREGION} --service ${SERVICE_NAME}  --force-new-deployment
    echo ""
    echo ""
    echo ""